function setupChart() {
  const range = document.querySelector<HTMLInputElement>("#inspect");
  if (!range) return;
  const series = range.dataset.series!.split(",").map(Number);
  const point = document.querySelector("#point")!;
  const update = () => {
    const i = range.valueAsNumber,
      label = series[i] + "% · " + (i === 60 ? "Now" : (60 - i) * 5 + "s ago");
    point.setAttribute("cx", String(i * 10));
    point.setAttribute("cy", String(190 - series[i] * 1.8));
    document.querySelector("#hair")!.setAttribute("d", "M" + i * 10 + " 0V200");
    document.querySelector("#reading")!.textContent = label;
    range.setAttribute("aria-valuetext", label);
  };
  range.oninput = update;
  update();
  const plot = document.querySelector<HTMLElement>(".chart")!;
  plot.onpointermove = plot.onpointerdown = (e) => {
    const rect = plot.getBoundingClientRect();
    range.value = String(Math.round((60 * (e.clientX - rect.left)) / rect.width));
    update();
  };
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(([entry]) => {
      plot.classList.toggle("visible", entry.isIntersecting);
    });
    observer.observe(plot);
  }
}
function setupSimulation() {
  const advance = document.querySelector<HTMLButtonElement>("#advance");
  if (!advance) return;
  const tracks = document.querySelector<HTMLElement>("#tracks")!;
  const modes = document.querySelectorAll<HTMLButtonElement>("[data-coord]");
  let coordinated = true,
    step = 0;
  function draw() {
    modes.forEach((el) =>
      el.setAttribute("aria-pressed", String(coordinated === (el.dataset.coord === "yes"))),
    );
    const states = [
      step >= 2 ? "Finished" : "Running",
      step >= 3 ? "Finished" : "Running",
      step === 0 ? "Ready" : step === 4 ? "Finished" : coordinated && step < 3 ? "Queued" : "Running",
    ];
    tracks.querySelectorAll("details").forEach((row, i) => {
      const state = states[i];
      row.dataset.state = state;
      row.querySelector(".condition")!.textContent = state;
      row.querySelector(".lease")!.textContent = !coordinated
        ? "No reservation."
        : (
            {
              Queued: "Waiting for incompatible leases.",
              Ready: "No request yet.",
              Finished: "Reservation released.",
              Running: "Reservation active.",
            } as Record<string, string>
          )[state];
    });
    tracks.dataset.overlap = String(!coordinated && step > 0 && step < 3);
    advance!.textContent = [
      "Request benchmark",
      "Finish build",
      "Finish render",
      "Finish benchmark",
      "Run again",
    ][step];
    document.querySelector("#outcome")!.textContent = [
      coordinated
        ? "Inspect a row to see who holds each reservation."
        : "Neither job holds a lease. Start a benchmark to see the overlap.",
      coordinated
        ? "Queued. Both Codex and Claude Code hold incompatible leases."
        : "All three jobs overlap. The measurement includes contention.",
      coordinated
        ? "CPU released. The benchmark still needs the GPU render to finish."
        : "The build finished. The render still competes with the benchmark.",
      coordinated
        ? "GPU released. The queue admitted the benchmark automatically."
        : "The benchmark started before the other jobs finished.",
      coordinated
        ? "Benchmark complete. Its exclusive lease was released."
        : "Benchmark complete. Other jobs ran during the measurement.",
    ][step];
  }
  const reset = () => {
    step = 0;
    tracks.querySelectorAll("details").forEach((row) => (row.open = false));
    draw();
  };
  modes.forEach(
    (el) =>
      (el.onclick = () => {
        coordinated = el.dataset.coord === "yes";
        reset();
      }),
  );
  advance.onclick = () => {
    step = (step + 1) % 5;
    draw();
  };
  document.querySelector<HTMLButtonElement>("#reset")!.onclick = reset;
  draw();
}
setupChart();
setupSimulation();
const divider = document.querySelector<HTMLInputElement>("#compare");
if (divider)
  divider.oninput = () => {
    divider.parentElement!.style.setProperty("--split", divider.value + "%");
    divider.setAttribute("aria-valuetext", divider.value + "% of image A");
  };
document.querySelectorAll<HTMLButtonElement>(".copy").forEach((button) => {
  button.onclick = async () => {
    const code = button.previousElementSibling!;
    const status = button.querySelector("span")!;
    try {
      await navigator.clipboard.writeText(code.textContent!);
      status.textContent = "Copied";
    } catch {
      const selection = window.getSelection();
      selection?.selectAllChildren(code);
      status.textContent = "Copy selection";
    }
    setTimeout(() => (status.textContent = "Copy"), 2500);
  };
});
