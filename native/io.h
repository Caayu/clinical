// Blocking Winsock primitives. Routing, authorization and HTTP live in Blood.
static SOCKET listener,client;
#include "readers.h"
int cd_listen(unsigned short port){
    // Hold a per-database server lock until process exit, including across ports.
    wchar_t lock[4300];
    swprintf(lock,4300,L"%ls.server.lock",database);
    if(CreateFileW(lock,GENERIC_WRITE,0,NULL,OPEN_ALWAYS,FILE_FLAG_DELETE_ON_CLOSE,NULL)==INVALID_HANDLE_VALUE)return GetLastError()==ERROR_SHARING_VIOLATION?-1:0;
    WSADATA w;
    if(WSAStartup(MAKEWORD(2,2),&w))return 0;
    listener=socket(AF_INET,SOCK_STREAM,IPPROTO_TCP);
    BOOL exclusive=TRUE;
    setsockopt(listener,SOL_SOCKET,SO_EXCLUSIVEADDRUSE,(char*)&exclusive,sizeof(exclusive));
    struct sockaddr_in a={0};
    a.sin_family=AF_INET;
    a.sin_addr.s_addr=htonl(INADDR_LOOPBACK);
    a.sin_port=htons(port);
    return bind(listener,(struct sockaddr*)&a,sizeof(a))==0 && listen(listener,32)==0;
}
int cd_accept(void){
    fd_set set; FD_ZERO(&set); FD_SET(listener,&set);
    int pending=collect_reader();
    if(pending==2)return -2;
    struct timeval timeout={pending?0:2,pending?1000:0};
    if(select(0,&set,NULL,NULL,&timeout)==0)return -1;
    client=accept(listener,NULL,NULL);
    DWORD ms=1200;
    setsockopt(client,SOL_SOCKET,SO_RCVTIMEO,(char*)&ms,sizeof(ms));
    setsockopt(client,SOL_SOCKET,SO_SNDTIMEO,(char*)&ms,sizeof(ms));
    return client!=INVALID_SOCKET;
}
size_t cd_recv(void){
    reserve(8192);
    int r=recv(client,out,8192,0);
    return used=r>0?r:0;
}
void cd_send(const char *s,size_t n){
    while(n){
        int r=send(client,s,(int)n,0);
        if(r<=0)break;
        n-=r;s+=r;
    }
}
void cd_end(void){if(client==INVALID_SOCKET)return;shutdown(client,SD_SEND);closesocket(client);}

typedef struct{HANDLE h;OVERLAPPED ov;DWORD data[16384];} Watch;
static Watch watches[16];
static int arm(Watch *w){
    ZeroMemory(&w->ov,sizeof(w->ov));
    return ReadDirectoryChangesW(w->h,w->data,sizeof(w->data),TRUE,
        FILE_NOTIFY_CHANGE_FILE_NAME|FILE_NOTIFY_CHANGE_DIR_NAME|FILE_NOTIFY_CHANGE_LAST_WRITE,
        NULL,&w->ov,NULL);
}
size_t cd_changes(const char *s,size_t n,unsigned i){
    used=0;
    if(i>=16)return 0;
    Watch *w=&watches[i];
    if(!w->h){
        wchar_t p[4096];
        if(!wide(s,n,p,4096)||!(attributes(p)&FILE_ATTRIBUTE_DIRECTORY))return 0;
        w->h=CreateFileW(p,FILE_LIST_DIRECTORY,FILE_SHARE_READ|FILE_SHARE_WRITE|FILE_SHARE_DELETE,NULL,
            OPEN_EXISTING,FILE_FLAG_BACKUP_SEMANTICS|FILE_FLAG_OVERLAPPED,NULL);
        if(w->h==INVALID_HANDLE_VALUE){w->h=NULL;return 0;}
        if(!arm(w)){CloseHandle(w->h);w->h=NULL;}
        return 0;
    }
    DWORD bytes=0;
    if(!GetOverlappedResult(w->h,&w->ov,&bytes,FALSE)){
        if(GetLastError()==ERROR_IO_INCOMPLETE)return 0;
        bytes=0;
    }
    if(!bytes)append("*\n");
    for(DWORD pos=0;pos<bytes;){
        FILE_NOTIFY_INFORMATION *v=(FILE_NOTIFY_INFORMATION*)((char*)w->data+pos);
        char file[8192];
        int k=WideCharToMultiByte(CP_UTF8,WC_ERR_INVALID_CHARS,v->FileName,v->FileNameLength/2,file,sizeof(file)-1,NULL,NULL);
        file[k]=0;
        if(k)append("%s\n",file);
        if(!v->NextEntryOffset)break;
        pos+=v->NextEntryOffset;
    }
    if(!arm(w)){CloseHandle(w->h);w->h=NULL;}
    return used;
}

#include <shellapi.h>
int cd_folder(const char *s,size_t n){
    wchar_t path[4096],explorer[MAX_PATH+20];
    if(!wide(s,n,path,4096)||!attributes(path))return 0;
    wchar_t *cut=wcsrchr(path,L'\\');
    if(!cut)return 0;
    *cut=0;
    if(!(attributes(path)&FILE_ATTRIBUTE_DIRECTORY))return 0;
    UINT len=GetWindowsDirectoryW(explorer,MAX_PATH);
    if(!len||len>=MAX_PATH)return 0;
    wcscat(explorer,L"\\explorer.exe");
    wchar_t arg[4100];
    swprintf(arg,4100,L"\"%ls\"",path);
    return (INT_PTR)ShellExecuteW(NULL,L"open",explorer,arg,NULL,SW_SHOWNORMAL)>32;
}


int cd_install_dir(void) {
    wchar_t exe[4096];
    DWORD n=GetModuleFileNameW(NULL,exe,4096);
    if(!n||n>=4096)return 0;
    wchar_t *p=wcsrchr(exe,L'\\');
    if(!p)return 0;
    *p=0;return SetCurrentDirectoryW(exe);
}

