#include <tlhelp32.h>
#include <psapi.h>
#include <pdh.h>
#include <pdhmsg.h>

static PDH_HQUERY query;
static PDH_HCOUNTER counters[6];
static void gpu_start(void){
    if(PdhOpenQueryW(NULL,0,&query)!=ERROR_SUCCESS)return;
    const wchar_t *paths[]={
        L"\\GPU Engine(*)\\Utilization Percentage",
        L"\\GPU Adapter Memory(*)\\Dedicated Usage",
        L"\\GPU Adapter Memory(*)\\Shared Usage",
        L"\\PhysicalDisk(_Total)\\Disk Bytes/sec",
        L"\\GPU Process Memory(*)\\Dedicated Usage",
        L"\\GPU Process Memory(*)\\Shared Usage"
    };
    for(int i=0;i<6;i++)
        if(PdhAddEnglishCounterW(query,paths[i],0,&counters[i])!=ERROR_SUCCESS)counters[i]=NULL;
}
#include "gpu.h"

size_t cd_metrics(int detail){
    static uint64_t previous;
    FILETIME collected;
    GetSystemTimeAsFileTime(&collected);
    uint64_t prior=previous;
    previous=ticks(collected);
    gpu_used=0;
    used=0;
    FILETIME idle,k,u,t,e;
    MEMORYSTATUSEX m={.dwLength=sizeof(m)};
    if(!query)gpu_start();
    if(query)PdhCollectQueryData(query);
    if(!GetSystemTimes(&idle,&k,&u)||!GlobalMemoryStatusEx(&m))return 0;
    PDH_FMT_COUNTERVALUE rate;
    long long disk=-1;
    if(counters[3] && PdhGetFormattedCounterValue(counters[3],PDH_FMT_LARGE,NULL,&rate)==ERROR_SUCCESS && rate.CStatus<=1)
        disk=rate.largeValue;
    long long load=gpu_count(0,detail);
    if(detail){gpu_count(4,1);gpu_count(5,1);}
    append("%llu\t%llu\t%llu\t%llu\t%lld\t%lld\t%lld\t%lld\n",ticks(k)+ticks(u),ticks(idle),
        m.ullTotalPhys,m.ullAvailPhys,load,gpu_count(1,0),gpu_count(2,0),disk);
    HANDLE snap=CreateToolhelp32Snapshot(TH32CS_SNAPPROCESS,0);
    if(snap==INVALID_HANDLE_VALUE)return used;
    PROCESSENTRY32W p={.dwSize=sizeof(p)};
    if(Process32FirstW(snap,&p))do{
        char name[1100];utf8(p.szExeFile,name,sizeof(name));
        if(!name[0]||strpbrk(name,"\t\r\n"))continue;
        PROCESS_MEMORY_COUNTERS mem={.cb=sizeof(mem)};
        IO_COUNTERS io={0};
        uint64_t start=0,cpu=0,birth=0;
        HANDLE proc=OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION,FALSE,p.th32ProcessID);
        if(proc){
            if(GetProcessTimes(proc,&t,&e,&k,&u)){start=epoch(t);birth=ticks(t);cpu=ticks(k)+ticks(u);}
            GetProcessMemoryInfo(proc,&mem,sizeof(mem));
            GetProcessIoCounters(proc,&io);
            CloseHandle(proc);
        }
        GpuUsage *g=detail&&birth&&birth<=prior?usage_for(p.th32ProcessID,0):NULL;
        append("%s\t%lu\t%lu\t%llu\t%llu\t%llu\t%llu\t%llu\t%llu\t%lld\t%lld\t%lld\t%s\n",name,p.th32ProcessID,p.th32ParentProcessID,
               start,cpu,(uint64_t)mem.WorkingSetSize,io.ReadTransferCount,io.WriteTransferCount,birth,
               g&&g->peak>=0?(long long)(g->peak*10+0.5):-1,g?g->dedicated:-1,g?g->shared:-1,g?g->engine:"-");
    }while(Process32NextW(snap,&p));
    CloseHandle(snap);
    return used;
}
