// PDH exposes one formatted item per engine or physical adapter and PID.
// Process utilization is the busiest individual engine. System utilization
// groups matching hardware engine instances before taking their maximum.
typedef struct {
    DWORD pid;
    double peak;
    long long dedicated,shared;
    char engine[48];
} GpuUsage;
static GpuUsage gpu[4096];
static size_t gpu_used;
static GpuUsage *usage_for(DWORD pid,int create){
    for(size_t i=0;i<gpu_used;i++)if(gpu[i].pid==pid)return &gpu[i];
    if(!create||gpu_used>=4096)return NULL;
    GpuUsage *g=&gpu[gpu_used++];
    *g=(GpuUsage){pid,-1,-1,-1,"-"};
    return g;
}
typedef struct {const wchar_t *id;double percent;} Engine;
static long long gpu_count(int i,int detail){
    DWORD bytes=0,count=0;
    if(!counters[i]||PdhGetFormattedCounterArrayW(counters[i],PDH_FMT_DOUBLE,&bytes,&count,NULL)!=PDH_MORE_DATA)return -1;
    PDH_FMT_COUNTERVALUE_ITEM_W *items=malloc(bytes);
    Engine engines[512];
    size_t active=0;
    double total=-1;
    if(items&&PdhGetFormattedCounterArrayW(counters[i],PDH_FMT_DOUBLE,&bytes,&count,items)==ERROR_SUCCESS){
        for(DWORD j=0;j<count;j++){
            PDH_FMT_COUNTERVALUE v=items[j].FmtValue;
            if(v.CStatus>1 || !(v.doubleValue>=0))continue;
            double sample=v.doubleValue;
            if(i==1||i==2){total=(total<0?0:total)+sample;continue;}
            const wchar_t *name=items[j].szName;
            if(!name||wcsncmp(name,L"pid_",4))continue;
            wchar_t *suffix=NULL;
            unsigned long pid=wcstoul(name+4,&suffix,10);
            if(!pid||!suffix||wcsncmp(suffix,L"_luid_",6))continue;
            GpuUsage *g=detail?usage_for(pid,1):NULL;
            if(i==0){
                const wchar_t *kind=wcsstr(suffix,L"_engtype_");
                if(!kind)continue;
                if(g&&sample>g->peak){
                    g->peak=sample;
                    utf8(kind+9,g->engine,sizeof(g->engine));
                    if(strpbrk(g->engine,"\t\r\n"))g->engine[0]=0;
                }
                if(total<0)total=0;
                if(sample==0)continue;
                size_t k=0;
                while(k<active&&wcscmp(engines[k].id,suffix))k++;
                if(k==512)continue;
                if(k==active)engines[active++]=(Engine){suffix,0};
                engines[k].percent+=sample;
                if(engines[k].percent>total)total=engines[k].percent;
            }else if(g){
                long long *mem=i==4?&g->dedicated:&g->shared;
                *mem=(*mem<0?0:*mem)+(long long)sample;
            }
        }
    }
    free(items);
    return (long long)(i==0&&total>100?100:total);
}
