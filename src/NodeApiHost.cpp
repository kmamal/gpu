#include <windows.h>
#include <delayimp.h>

#include <cstdlib>
#include <cstring>

namespace {

// The import library describes the ABI. Its name need not match the running host.
FARPROC WINAPI ResolveNodeApi(unsigned event, PDelayLoadInfo request) {
    if (event != dliNotePreLoadLibrary ||
        std::strcmp(request->szDll, DAWN_NODE_API_IMPORT_NAME) != 0) {
        return nullptr;
    }

    if (request->dlp.fImportByName) {
        constexpr LPCWSTR candidates[] = {nullptr, L"libnode.dll"};
        for (const auto name : candidates) {
            const auto image = GetModuleHandleW(name);
            if (image && GetProcAddress(image, "napi_get_version") &&
                GetProcAddress(image, request->dlp.szProcName)) {
                return reinterpret_cast<FARPROC>(image);
            }
        }
    }

    // A null return would ask the loader to search for another executable on disk.
    request->dwLastError = ERROR_MOD_NOT_FOUND;
    const ULONG_PTR context[] = {reinterpret_cast<ULONG_PTR>(request)};
    RaiseException(VcppException(ERROR_SEVERITY_ERROR, ERROR_MOD_NOT_FOUND),
                   EXCEPTION_NONCONTINUABLE, 1, context);
    std::abort();
}

}  // namespace

extern "C" const PfnDliHook __pfnDliNotifyHook2 = ResolveNodeApi;
