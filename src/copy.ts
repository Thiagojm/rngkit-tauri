export const copy = {
  product: 'RngKit',
  skipToMain: 'Skip to main content',
  destinations: {
    collect: 'Collect',
    reports: 'Reports',
    combine: 'Combine',
    help: 'Help',
  },
  primaryNav: 'Primary',
  theme: {
    legend: 'Theme',
    system: 'System',
    light: 'Light',
    dark: 'Dark',
  },
  fold: {
    label: 'Fold',
    raw: '0 - Raw',
  },
  sampleBits: 'Sample size (bits)',
  sampleInterval: 'Interval (seconds)',
  outputRoot: 'Output folder',
  noOutputFolder: 'No output folder selected. Choose a folder to continue.',
  entropySource: 'Entropy source',
  refreshSources: 'Refresh sources',
  errorPanelHeading: 'What happened',
  inputFile: 'Input file',
  reportFile: 'Report file',
  sessionName: 'Session name',
  sessionLocked: {
    collecting: 'Settings are locked while a session is collecting.',
    stopping: 'Settings are locked while a session is stopping.',
  },
  deviceSetup: 'Device setup',
  openDeviceSetupFolder: 'Open device setup folder',
  openingDeviceSetupFolder: 'Opening the device setup folder…',
  chooseFolder: 'Choose folder',
  openWorkingFolder: 'Open working folder',
  start: 'Start',
  stop: 'Stop',
  startAnother: 'Start another session',
  openSessionFolder: 'Open session folder',
  chooseReportInput: 'Choose input',
  chooseAnotherInput: 'Choose another file',
  generateReport: 'Generate report',
  openReport: 'Open report',
  openContainingFolder: 'Open containing folder',
  replaceTitle: 'Replace existing report?',
  replaceBody:
    'A report for this file already exists. Cancel keeps it; Replace overwrites it.',
  cancel: 'Cancel',
  replace: 'Replace',
  chooseCsvInputs: 'Add files',
  clearCombineInputs: 'Clear all',
  removeCombineInput: 'Remove',
  createDerived: 'Create combined file',
  combinedFileName: 'Combined file name',
  openCombinedFolder: 'Open combined folder',
  generateXlsx: 'Generate XLSX',
  openFolder: 'Open folder',
  outcome: {
    dismiss: 'Dismiss',
    actionErrorTitle: 'Action could not be completed',
    openSessionFolder: 'Open session folder',
    openReport: 'Open report',
    openReportFolder: 'Open report folder',
    openDerivedFolder: 'Open combined folder',
    openCollectionWorkingFolder: 'Open Collect working folder',
    openReportWorkingFolder: 'Open Reports working folder',
    openCombineWorkingFolder: 'Open Combine working folder',
  },
  chart: {
    title: 'Descriptive cumulative Z',
    boundary: 'Z shows balance over time; it does not certify randomness.',
    xAxis: 'Sample index',
    yAxis: 'Z',
    series: 'Cumulative Z',
    zero: 'Zero',
    refPlus: 'Reference +1.96',
    refMinus: 'Reference -1.96',
    fitAll: 'Fit all',
    empty: 'No samples yet. The chart starts with the first sample.',
    caption:
      'Sample index versus descriptive cumulative Z. The zero line and ±1.96 lines are visual guides only.',
    retainedPoints: 'Retained points',
    following: 'Following new samples',
    paused: 'View paused; new samples still append',
    wholeSession: 'Showing the whole session',
    zoomed: 'Zoomed view — use Fit all to see the whole session',
  },
  close: {
    title: 'Stop collection before closing?',
    body: 'The session is still collecting. Stop and exit waits for the recording to finish, then closes the window. Keep collecting cancels the close.',
    keep: 'Keep collecting',
    stopAndExit: 'Stop and exit',
    finalizingTitle: 'Finishing the session',
    finalizingBody:
      'The session is stopping. The window will close after the recording is finalized. Closing again does not force quit.',
    finalizingReason: 'The window will close after finalization.',
  },
  errors: {
    copyDiagnostics: 'Copy diagnostics',
    copied: 'Diagnostics copied',
    copyFailed: 'Diagnostics could not be copied.',
    empty: 'No diagnostics are available.',
  },
  noSources:
    'No source found yet. Connect your device and select Refresh sources. RngKit never selects a source for you.',
  noReportInput: 'Choose a recording to start',
  noCombineInputs: 'Add two or more CSV files',
  status: 'Status',
  intro: {
    help: 'Learn the app in three steps, or jump to the question you have.',
    collect: 'Record samples from one source and watch the balance live.',
    reports:
      'Turn a recording into an Excel (XLSX) report, saved next to the original file.',
    combine:
      'Join CSV recordings into one new file, in time order. The originals never change.',
  },
  howItWorks: 'How this works',
  running: {
    generatingReport: 'Generating the report…',
    combining: 'Creating the combined file…',
  },
  reports: {
    emptyBody:
      'Pick any file from a session folder, a combined file, or a single CSV or BIN file. You can check the details before anything is saved.',
    insideTitle: 'What you get',
    inside: [
      {
        icon: 'table',
        title: 'Summary sheet',
        text: 'Source, settings, totals, and the final Z.',
      },
      {
        icon: 'reports',
        title: 'Samples sheet',
        text: 'Every sample with its time, count of 1 bits, and cumulative values.',
      },
      {
        icon: 'chart',
        title: 'Z chart',
        text: 'Cumulative Z with guide lines at zero and ±1.96.',
      },
    ],
    readOnly: 'Your recording is only read, never changed.',
    exists: 'Report already exists',
    ready: 'Ready to generate',
    existsNote:
      'An XLSX file already exists. Generate report asks before replacing it.',
  },
  combine: {
    emptyBody:
      'Files can come from different folders. RngKit checks them and shows any problem before it creates the new file.',
    rules: [
      {
        icon: 'check',
        title: 'Must match',
        text: 'Sample size and interval, exactly.',
      },
      {
        icon: 'combine',
        title: 'May differ',
        text: 'Source, fold, and format: current or legacy v3 CSV.',
      },
      {
        icon: 'alert',
        title: 'Not accepted',
        text: 'BIN files, or time ranges that overlap.',
      },
    ],
    listTitle: 'Input files',
    compatible: 'These files are compatible.',
    created: 'New file created',
    timeline: 'Timeline',
  },
  update: {
    region: 'Update',
    version: (version: string) => `Version ${version}`,
    show: (version: string) => `Update to ${version}`,
    available: (version: string) => `RngKit ${version} is available.`,
    availableDetail: (current: string) =>
      `You have ${current}. RngKit will close to install it and then open again.`,
    installing: (version: string) =>
      `Downloading and installing RngKit ${version}…`,
    failed: 'The update was not installed. Your current version still works.',
    password: 'Your system will ask for an administrator password.',
    install: 'Update now',
    retry: 'Try again',
    releaseNotes: 'Release notes',
    downloadPage: 'Open download page',
    later: 'Later',
    heading: 'Version and updates',
    installed: (version: string) => `RngKit ${version} is installed.`,
    privacy:
      'When it opens, RngKit asks GitHub whether a newer version exists. It sends no session data. Without internet, RngKit works normally.',
    check: 'Check for updates',
    checking: 'Checking for updates…',
    upToDate: 'You have the latest version.',
    checkFailed:
      'Could not check for updates. Check your internet connection and try again.',
    where: 'Use Check for updates at the bottom of the menu.',
    unsupported: 'Updates are available only in the installed app.',
  },
  metrics: {
    samples: 'Samples',
    elapsed: 'Elapsed',
    onesShare: 'Share of 1 bits',
    cumulativeZ: 'Cumulative Z',
    overruns: 'Overruns',
  },
} as const;

export const FOLD_OPTIONS = [
  { value: 0, label: copy.fold.raw },
  { value: 1, label: '1' },
  { value: 2, label: '2' },
  { value: 3, label: '3' },
  { value: 4, label: '4' },
] as const;

export function foldLabel(fold: number | null): string {
  if (fold === null) return '—';
  return (
    FOLD_OPTIONS.find((option) => option.value === fold)?.label ?? String(fold)
  );
}
