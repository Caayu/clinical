#include <tlhelp32.h>
#include <psapi.h>
#include <pdh.h>
#include <pdhmsg.h>

static PDH_HQUERY query;
static PDH_HCOUNTER counters[4];
static void gpu_start(void){
    if(PdhOpenQueryW(NULL,0,&query)!=ERROR_SUCCESS)return;
    const wchar_t *paths[]={
        L"\\GPU Engine(*)\\Utilization Percentage",
        L"\\GPU Adapter Memory(*)\\Dedicated Usage",
        L"\\GPU Adapter Memory(*)\\Shared Usage",
        L"\\PhysicalDisk(_Total)\\Disk Bytes/sec"
    };
    for(int i=0;i<4;i++)
        if(PdhAddEnglishCounterW(query,paths[i],0,&counters[i])!=ERROR_SUCCESS)counters[i]=NULL;
}
static long long gpu_count(int i){
    DWORD bytes=0,count=0;
    if(!counters[i]||PdhGetFormattedCounterArrayW(counters[i],PDH_FMT_DOUBLE,&bytes,&count,NULL)!=PDH_MORE_DATA)return -1;
    PDH_FMT_COUNTERVALUE_ITEM_W *items=malloc(bytes);
    double value=-1;
    if(items&&PdhGetFormattedCounterArrayW(counters[i],PDH_FMT_DOUBLE,&bytes,&count,items)==ERROR_SUCCESS){
        for(DWORD j=0;j<count;j++){
            PDH_FMT_COUNTERVALUE v=items[j].FmtValue;
            if(v.CStatus>1)continue;
            if(i==0){if(v.doubleValue>value)value=v.doubleValue;}
            else value=(value<0?0:value)+v.doubleValue;
        }
    }
    free(items);return (long long)value;
}

size_t cd_metrics(void){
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
    append("%llu\t%llu\t%llu\t%llu\t%lld\t%lld\t%lld\t%lld\n",ticks(k)+ticks(u),ticks(idle),
        m.ullTotalPhys,m.ullAvailPhys,gpu_count(0),gpu_count(1),gpu_count(2),disk);
    HANDLE snap=CreateToolhelp32Snapshot(TH32CS_SNAPPROCESS,0);
    if(snap==INVALID_HANDLE_VALUE)return used;
    PROCESSENTRY32W p={.dwSize=sizeof(p)};
    if(Process32FirstW(snap,&p))do{
        char name[1100];utf8(p.szExeFile,name,sizeof(name));
        if(!name[0]||strpbrk(name,"\t\r\n"))continue;
        PROCESS_MEMORY_COUNTERS mem={.cb=sizeof(mem)};
        IO_COUNTERS io={0};
        uint64_t start=0,cpu=0;
        HANDLE proc=OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION,FALSE,p.th32ProcessID);
        if(proc){
            if(GetProcessTimes(proc,&t,&e,&k,&u)){start=epoch(t);cpu=ticks(k)+ticks(u);}
            GetProcessMemoryInfo(proc,&mem,sizeof(mem));
            GetProcessIoCounters(proc,&io);
            CloseHandle(proc);
        }
        append("%s\t%lu\t%lu\t%llu\t%llu\t%llu\t%llu\t%llu\n",name,p.th32ProcessID,p.th32ParentProcessID,
               start,cpu,(uint64_t)mem.WorkingSetSize,io.ReadTransferCount,io.WriteTransferCount);
    }while(Process32NextW(snap,&p));
    CloseHandle(snap);
    return used;
}
