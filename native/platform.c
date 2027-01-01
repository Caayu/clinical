#include <windows.h>
#include <winsqlite/winsqlite3.h>
#include <stdio.h>
int cd_probe(void) {
    sqlite3 *db = NULL;
    sqlite3_open(":memory:", &db);
    printf("SQLite %s\n", sqlite3_libversion());
    int rc = sqlite3_exec(db, "SELECT json_object('n',1)", NULL, NULL, NULL);
    sqlite3_close(db);
    return rc;
}
