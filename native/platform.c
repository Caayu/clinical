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
    fprintf(stderr,"Conductor SQLite: %s\n",sqlite3_errmsg(db));
    sqlite3_close_v2(db);
    exit(74);
}
void cd_open(void) {
    wchar_t dir[4096],file[4200];
    DWORD n=GetEnvironmentVariableW(L"CONDUCTOR_HOME",dir,4000);
    if (!n) {
        n=GetEnvironmentVariableW(L"LOCALAPPDATA",dir,4000);
        if(n && n<4000) wcscat(dir,L"\\Conductor");
    }
    if (!n || n>=4000) exit(74);
    CreateDirectoryW(dir,NULL);
    swprintf(file,4200,L"%ls\\conductor.sqlite",dir);
    if(sqlite3_open16(file,&db)!=SQLITE_OK) die();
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
    HANDLE h=OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION,FALSE,pid);
    if(!h) return 0;
    int ok=GetProcessTimes(h,&t,&e,&k,&u);
    CloseHandle(h);
    return ok ? (((uint64_t)t.dwHighDateTime<<32)|t.dwLowDateTime) : 0;
}
