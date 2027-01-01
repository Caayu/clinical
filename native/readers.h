// Two private read-only SQLite connections. No thread may borrow the main
// connection, transient buffer or a Blood slice after cd_submit returns.
typedef struct {
    HANDLE thread;
    SOCKET socket;
    char *query,*args,*answer;
    size_t bytes,length;
    ULONGLONG deadline;
} ReadJob;
static ReadJob jobs[2];

static int interrupted(void *ctx){
    ReadJob *j=ctx;
    if(GetTickCount64()>=j->deadline)return 1;
    fd_set set; FD_ZERO(&set); FD_SET(j->socket,&set);
    struct timeval zero={0};
    if(select(0,&set,NULL,NULL,&zero)<=0)return 0;
    char c;
    return recv(j->socket,&c,1,MSG_PEEK)<=0;
}
static DWORD WINAPI read_page(void *ctx){
    ReadJob *j=ctx;
    sqlite3 *reader=NULL;
    sqlite3_stmt *st=NULL;
    char path[17000];
    if(!WideCharToMultiByte(CP_UTF8,WC_ERR_INVALID_CHARS,database,-1,path,sizeof(path),NULL,NULL))goto done;
    if(sqlite3_open_v2(path,&reader,SQLITE_OPEN_READONLY,NULL)!=SQLITE_OK)goto done;
    if(!install_clock(reader))goto done;
    sqlite3_busy_timeout(reader,300);
    sqlite3_exec(reader,"PRAGMA trusted_schema=OFF",NULL,NULL,NULL);
    sqlite3_progress_handler(reader,20000,interrupted,j);
    if(sqlite3_prepare_v2(reader,j->query,-1,&st,NULL)!=SQLITE_OK || !sqlite3_stmt_readonly(st))goto done;
    char *p=j->args;
    for(int i=1;i<=sqlite3_bind_parameter_count(st);i++){
        char *end=memchr(p,0,j->args+j->bytes-p);
        if(!end || sqlite3_bind_text(st,i,p,(int)(end-p),SQLITE_STATIC)!=SQLITE_OK)goto done;
        p=end+1;
    }
    if(sqlite3_step(st)==SQLITE_ROW){
        const unsigned char *s=sqlite3_column_text(st,0);
        int n=sqlite3_column_bytes(st,0);
        if(s && n>0 && n<=4194304 && (j->answer=malloc(n))){
            memcpy(j->answer,s,n);
            j->length=n;
        }
    }
done:
    sqlite3_finalize(st);
    if(reader)sqlite3_close(reader);
    return 0;
}

int cd_submit(const char *sql,size_t n,const char *args,size_t len){
    for(int i=0;i<2;i++){
        ReadJob *j=&jobs[i];
        if(j->thread)continue;
        j->query=malloc(n+1+len);
        if(!j->query)return 0;
        memcpy(j->query,sql,n);j->query[n]=0;
        j->args=j->query+n+1;j->bytes=len;
        if(len)memcpy(j->args,args,len);
        j->socket=client;j->deadline=GetTickCount64()+8000;
        j->thread=CreateThread(NULL,0,read_page,j,0,NULL);
        if(!j->thread){free(j->query);return 0;}
        client=INVALID_SOCKET;
        return 1;
    }
    return 0;
}
static int collect_reader(void){
    int pending=0;
    for(int i=0;i<2;i++){
        ReadJob *j=&jobs[i];
        if(!j->thread)continue;
        pending=1;
        if(WaitForSingleObject(j->thread,0)!=WAIT_OBJECT_0)continue;
        CloseHandle(j->thread);
        client=j->socket;
        used=j->length;
        if(used){reserve(used);memcpy(out,j->answer,used);}
        free(j->answer);free(j->query);
        memset(j,0,sizeof(*j));
        return 2;
    }
    return pending;
}
size_t cd_ready(void){return used;}
