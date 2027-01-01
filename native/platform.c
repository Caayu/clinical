// Single connection per process. The Blood caller consumes the returned slice
// before the next call. Never use this service from a thread pool.
#define WIN32_LEAN_AND_MEAN
#include <winsock2.h>
#include <windows.h>
#include <winsqlite/winsqlite3.h>
#include <stdio.h>
#include <stdlib.h>
#include <stdint.h>
#include <wchar.h>
#include <stdarg.h>
#include <wctype.h>
#include "clock.h"

static sqlite3 *db;
static char *out;
static size_t used, capacity;
static void reserve(size_t n) {
    if (n <= capacity) return;
    capacity = n * 2 + 1024;
    out = realloc(out,capacity);
    if (!out) exit(70);
}
static void append(const char *fmt, ...) {
    va_list a;
    va_start(a,fmt);
    int n=_vscprintf(fmt,a);
    va_end(a);
    if (n<0) return;
    reserve(used+n+1);
    va_start(a,fmt);
    vsnprintf(out+used,n+1,fmt,a);
    va_end(a);
    used+=n;
}
void cd_copy(char *dst,size_t n) { if (n && n==used) memcpy(dst,out,n); }
static void die(void) {
    fprintf(stderr,"Clinical SQLite: %s\n",sqlite3_errmsg(db));
    sqlite3_close_v2(db);
    exit(74);
}

static wchar_t database[4200];
static int db_path(wchar_t *file,int legacy,int create){
    wchar_t dir[4096];
    DWORD n=GetEnvironmentVariableW(legacy?L"CONDUCTOR_HOME":L"CLINICAL_HOME",dir,4000);
    if(!n){
        n=GetEnvironmentVariableW(L"LOCALAPPDATA",dir,4000);
        if(n && n<4000) wcscat(dir,legacy?L"\\Conductor":L"\\Clinical");
    }
    if(!n || n>=4000)return 0;
    if(create && !CreateDirectoryW(dir,NULL) && GetLastError()!=ERROR_ALREADY_EXISTS)return 0;
    swprintf(file,4200,L"%ls\\%ls.sqlite",dir,legacy?L"conductor":L"clinical");
    return 1;
}
static int valid_snapshot(sqlite3 *c){
    sqlite3_stmt *s=NULL;
    int ok=sqlite3_prepare_v2(c,"SELECT 1 FROM pragma_quick_check,pragma_user_version WHERE quick_check='ok' AND user_version BETWEEN 1 AND 3 AND (SELECT count(*) FROM sqlite_master WHERE type='table' AND name IN ('operations','events','projects','leases','artifacts','settings','roots','cache','samples'))=9",-1,&s,0)==SQLITE_OK && sqlite3_step(s)==SQLITE_ROW;
    sqlite3_finalize(s);
    return ok;
}
// Read-only online backup includes committed WAL pages. Never overwrite an existing database.
int cd_migrate(void){
    wchar_t old[4200],tmp[4300];
    char path[17000];
    if(!db_path(database,0,1)||!db_path(old,1,0))return 0;
    if(GetFileAttributesW(database)!=INVALID_FILE_ATTRIBUTES)return 2;
    if(GetFileAttributesW(old)==INVALID_FILE_ATTRIBUTES)return 3;
    if(!WideCharToMultiByte(CP_UTF8,WC_ERR_INVALID_CHARS,old,-1,path,sizeof(path),NULL,NULL))return 0;
    swprintf(tmp,4300,L"%ls.%lu.%llu.tmp",database,GetCurrentProcessId(),GetTickCount64());
    HANDLE h=CreateFileW(tmp,GENERIC_WRITE,0,NULL,CREATE_NEW,FILE_ATTRIBUTE_NORMAL,NULL);
    if(h==INVALID_HANDLE_VALUE)return 0;
    CloseHandle(h);
    sqlite3 *source=NULL,*copy=NULL;
    int ok=0;
    if(sqlite3_open_v2(path,&source,SQLITE_OPEN_READONLY,NULL)==SQLITE_OK && sqlite3_open16(tmp,&copy)==SQLITE_OK){
        sqlite3_busy_timeout(source,5000);
        sqlite3_backup *b=sqlite3_backup_init(copy,"main",source,"main");
        if(b){
            int status=sqlite3_backup_step(b,-1);
            ok=sqlite3_backup_finish(b)==SQLITE_OK && status==SQLITE_DONE && valid_snapshot(copy);
        }
    }
    sqlite3_close(source);
    sqlite3_close(copy);
    if(ok && MoveFileExW(tmp,database,MOVEFILE_WRITE_THROUGH))return 1;
    DeleteFileW(tmp);
    return 0;
}
uint64_t cd_uptime(void){return GetTickCount64()/1000;}
void cd_open(void) {
    int old=!GetEnvironmentVariableW(L"CLINICAL_HOME",NULL,0) && GetEnvironmentVariableW(L"CONDUCTOR_HOME",NULL,0);
    if(!db_path(database,old,1))exit(74);
    if(!old && !GetEnvironmentVariableW(L"CLINICAL_HOME",NULL,0) && GetFileAttributesW(database)==INVALID_FILE_ATTRIBUTES){
        wchar_t legacy[4200];
        if(db_path(legacy,1,0) && GetFileAttributesW(legacy)!=INVALID_FILE_ATTRIBUTES){
            fputs("A legacy workspace exists. Run clinical migrate before first use or set CLINICAL_HOME.\n",stderr);
            exit(74);
        }
    }
    if(sqlite3_open16(database,&db)!=SQLITE_OK) die();
    if(!install_clock(db))die();
    sqlite3_busy_timeout(db,10000);
}
void cd_close(void) { sqlite3_close(db); free(out); }
size_t cd_sql(const char *sql,size_t len,const char *args,size_t size) {
    const char *end=sql+len;
    used=0;
    while(sql<end) {
        sqlite3_stmt *st=NULL;
        const char *tail=NULL;
        if(sqlite3_prepare_v2(db,sql,(int)(end-sql),&st,&tail)!=SQLITE_OK || tail<=sql) die();
        sql=tail;
        if(!st) continue;
        const char *p=args;
        for(int i=1;i<=sqlite3_bind_parameter_count(st);i++){
            const char *z=p<args+size?memchr(p,0,args+size-p):NULL;
            if(!z || sqlite3_bind_text(st,i,p,(int)(z-p),SQLITE_STATIC)!=SQLITE_OK) die();
            p=z+1;
        }
        int rc;
        while((rc=sqlite3_step(st))==SQLITE_ROW) {
            const unsigned char *s=sqlite3_column_text(st,0);
            used=sqlite3_column_bytes(st,0);
            reserve(used);
            if(used) memcpy(out,s,used);
        }
        sqlite3_finalize(st);
        if(rc!=SQLITE_DONE) die();
    }
    return used;
}
uint32_t cd_pid(void){return GetCurrentProcessId();}
uint64_t cd_birth(DWORD pid){
    FILETIME t,e,k,u;
    HANDLE h=OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION|SYNCHRONIZE,FALSE,pid);
    if(!h) return 0;
    int ok=WaitForSingleObject(h,0)==WAIT_TIMEOUT && GetProcessTimes(h,&t,&e,&k,&u);
    CloseHandle(h);
    return ok ? (((uint64_t)t.dwHighDateTime<<32)|t.dwLowDateTime) : 0;
}

static int wide(const char *s,size_t n,wchar_t *p,int cap){
    if(!n || memchr(s,0,n)) return 0;
    int k=MultiByteToWideChar(CP_UTF8,MB_ERR_INVALID_CHARS,s,(int)n,p,cap-1);
    p[k]=0;
    return k;
}
// Only absolute local paths. Reject alternate streams, ambiguous components
// and every reparse point, including ancestors of a configured root.
static DWORD attributes(wchar_t *p) {
    if(!iswalpha(p[0])||p[1]!=':'||p[2]!='\\'||!p[3]||wcspbrk(p+3,L":/*?")) return 0;
    wchar_t drive[]={p[0],':','\\',0};
    if(GetDriveTypeW(drive)!=DRIVE_FIXED) return 0;
    for(wchar_t *s=p+3;;s++){
        if(*s && *s!='\\')continue;
        if(s[-1]=='.'||s[-1]==' '||s[-1]=='\\')return 0;
        wchar_t c=*s; *s=0;
        DWORD a=GetFileAttributesW(p);
        *s=c;
        if(a==INVALID_FILE_ATTRIBUTES||(a&FILE_ATTRIBUTE_REPARSE_POINT))return 0;
        if(!c)return a;
    }
}
int cd_kind(const char *s,size_t n){
    wchar_t p[4096];
    if(!wide(s,n,p,4096))return 0;
    DWORD a=attributes(p);
    return !a?0:(a&FILE_ATTRIBUTE_DIRECTORY)?2:1;
}
static uint64_t ticks(FILETIME t){return ((uint64_t)t.dwHighDateTime<<32)|t.dwLowDateTime;}
static uint64_t epoch(FILETIME t){uint64_t x=ticks(t)/10000000;return x>11644473600ULL?x-11644473600ULL:0;}
static void utf8(const wchar_t *name,char *s,int size){
    if(!WideCharToMultiByte(CP_UTF8,WC_ERR_INVALID_CHARS,name,-1,s,size,NULL,NULL))s[0]=0;
}
size_t cd_dir(const char *s,size_t n) {
    wchar_t p[4096]; WIN32_FIND_DATAW d;
    used=0;
    if(!wide(s,n,p,4090)||!(attributes(p)&FILE_ATTRIBUTE_DIRECTORY))return 0;
    wcscat(p,L"\\*");
    HANDLE h=FindFirstFileExW(p,FindExInfoBasic,&d,FindExSearchNameMatch,NULL,FIND_FIRST_EX_LARGE_FETCH);
    if(h==INVALID_HANDLE_VALUE)return 0;
    do{
        if(d.dwFileAttributes&FILE_ATTRIBUTE_REPARSE_POINT || !wcscmp(d.cFileName,L".")||!wcscmp(d.cFileName,L".."))continue;
        char name[1100];utf8(d.cFileName,name,sizeof(name));
        if(name[0]&&!strpbrk(name,"\t\r\n"))
            append("%s\t%c\t%llu\t%llu\n",name,d.dwFileAttributes&FILE_ATTRIBUTE_DIRECTORY?'d':'f',
                ((uint64_t)d.nFileSizeHigh<<32)|d.nFileSizeLow,epoch(d.ftLastWriteTime));
    }while(FindNextFileW(h,&d));
    FindClose(h);return used;
}
#include "metrics.h"
#include "io.h"

