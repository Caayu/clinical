// Windows SQLite builds may omit the localtime and utc modifiers.
// Use the dynamic time zone rules for the event's year, including historical DST.
static void wall_clock(sqlite3_context *ctx,int argc,sqlite3_value **values) {
    (void)argc;
    sqlite3_int64 seconds=sqlite3_value_int64(values[0]);
    if(sqlite3_value_type(values[0])==SQLITE_NULL || seconds<0 || seconds>253402300799LL)return;
    ULARGE_INTEGER ticks;
    ticks.QuadPart=(seconds+11644473600LL)*10000000ULL;
    FILETIME file={ticks.LowPart,ticks.HighPart};
    SYSTEMTIME in,out;
    if(!FileTimeToSystemTime(&file,&in))return;
    BOOL ok=sqlite3_user_data(ctx)?TzSpecificLocalTimeToSystemTimeEx(NULL,&in,&out)
                                 :SystemTimeToTzSpecificLocalTimeEx(NULL,&in,&out);
    if(!ok || !SystemTimeToFileTime(&out,&file))return;
    ticks.LowPart=file.dwLowDateTime;
    ticks.HighPart=file.dwHighDateTime;
    sqlite3_result_int64(ctx,(sqlite3_int64)(ticks.QuadPart/10000000ULL)-11644473600LL);
}
static int install_clock(sqlite3 *connection) {
    return sqlite3_create_function(connection,"wall",1,SQLITE_UTF8,NULL,wall_clock,NULL,NULL)==SQLITE_OK &&
           sqlite3_create_function(connection,"instant",1,SQLITE_UTF8,connection,wall_clock,NULL,NULL)==SQLITE_OK;
}
