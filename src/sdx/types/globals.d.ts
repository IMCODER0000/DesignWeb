declare global {
    interface Window {
        contextPath: string,
        currentUsername: string,
        currentLocale: string,
        appVersion: string,
        gitCommit: string,
        gitBranch: string,
        localeChangerEnabled: boolean,
        multiSolution: boolean,
        solutions: string[],
        currentSolution: string
    }
}
export {}
