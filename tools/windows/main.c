/*
 * Minimal Windows launcher. No CRT or third-party runtime is needed.
 * The complete offline HTML bundle is linked in as read-only data.
 */
typedef unsigned short WCHAR;
typedef unsigned long long PTR;
typedef unsigned int DWORD;
typedef void *HANDLE;
#define NULL ((void *)0)
#define CAP 2048
extern DWORD GetEnvironmentVariableW(const WCHAR *, WCHAR *, DWORD);
extern int CreateDirectoryW(const WCHAR *, void *);
extern HANDLE CreateFileW(const WCHAR *, DWORD, DWORD, void *, DWORD, DWORD, HANDLE);
extern int WriteFile(HANDLE, const void *, DWORD, DWORD *, void *);
extern int CloseHandle(HANDLE);
extern PTR ShellExecuteW(HANDLE, const WCHAR *, const WCHAR *, const WCHAR *, const WCHAR *, int);
extern int MessageBoxW(HANDLE, const WCHAR *, const WCHAR *, unsigned int);
extern void ExitProcess(DWORD) __attribute__((noreturn));
extern const unsigned char _binary_game_html_start[], _binary_game_html_end[];

WCHAR path[CAP];
const WCHAR title[] = L"Proof by Magic";
const WCHAR env[] = L"LOCALAPPDATA";
const WCHAR folder[] = L"\\Proof by Magic";
const WCHAR filename[] = L"\\Proof-by-Magic.html";
const WCHAR openVerb[] = L"open";
const WCHAR badFolder[] = L"Could not locate the game data folder.";
const WCHAR badPath[] = L"The game path is too long.";
const WCHAR badFile[] = L"Could not write the game file.";
const WCHAR badWrite[] = L"Could not save the complete game.";
const WCHAR badOpen[] = L"Could not launch the game. Set a default modern browser in Windows.";
int append(DWORD *length, const WCHAR *part) {
    while (*part) {
        if (*length >= CAP-1) return 0;
        path[(*length)++] = *part++;
    }
    path[*length] = 0;
    return 1;
}

void fail(const WCHAR *message) {
    MessageBoxW(NULL, message, title, 0x10);
    ExitProcess(1);
}

void entry(void) {
    DWORD length = GetEnvironmentVariableW(env, path, CAP), written = 0;
    if (!length || length >= CAP || !append(&length,folder))
        fail(badFolder);
    CreateDirectoryW(path,NULL);
    if (!append(&length,filename))
        fail(badPath);
    /* A stable path retains browser-local saves between game versions. */
    HANDLE file = CreateFileW(path,0x40000000,1,NULL,2,0x80,NULL);
    if (file == (HANDLE)(PTR)-1) fail(badFile);
    DWORD size = (DWORD)(_binary_game_html_end - _binary_game_html_start);
    int wrote = WriteFile(file,_binary_game_html_start,size,&written,NULL);
    CloseHandle(file);
    if (!wrote || written != size) fail(badWrite);
    if (ShellExecuteW(NULL,openVerb,path,NULL,NULL,1) <= 32)
        fail(badOpen);
    ExitProcess(0);
}
