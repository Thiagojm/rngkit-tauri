<script lang="ts">
  import { onMount, tick } from 'svelte';
  import HelpSection from '../components/help/HelpSection.svelte';
  import ZChartFigure from '../components/help/ZChartFigure.svelte';
  import Button from '../components/ui/Button.svelte';
  import Icon from '../components/ui/Icon.svelte';
  import IconTile from '../components/ui/IconTile.svelte';
  import PageHeader from '../components/ui/PageHeader.svelte';
  import { copy, FOLD_OPTIONS } from '../copy';
  import { openDeviceSetupFolder, safeErrorMessage } from '../ipc/client';
  import { ERROR_CODES } from '../ipc/types';
  import { RNGKIT_CORE_REVISION } from '../library-revision';
  import { appState } from '../state/app-state.svelte';

  let openingSetup = $state(false);
  let setupError = $state<string | null>(null);

  async function openSetupFolder(): Promise<void> {
    if (openingSetup) {
      return;
    }
    openingSetup = true;
    setupError = null;
    try {
      await openDeviceSetupFolder();
    } catch (error) {
      setupError = safeErrorMessage(error);
    } finally {
      openingSetup = false;
    }
  }

  const topics = [
    { id: 'help-quick-start', title: 'Quick start', icon: 'play' },
    { id: 'help-choosing-source', title: 'Choosing a source', icon: 'usb' },
    {
      id: 'help-collecting-safely',
      title: 'Collecting and stopping safely',
      icon: 'collect',
    },
    {
      id: 'help-understanding-chart',
      title: 'Understanding the chart',
      icon: 'chart',
    },
    { id: 'help-creating-reports', title: 'Creating reports', icon: 'reports' },
    { id: 'help-combining-files', title: 'Combining files', icon: 'combine' },
    { id: 'help-common-problems', title: 'Common problems', icon: 'alert' },
    { id: 'help-updates', title: copy.update.heading, icon: 'download' },
    {
      id: 'help-file-formats',
      title: 'File formats and version details',
      icon: 'code',
    },
  ] as const;
  const [
    quickStart,
    choosing,
    collecting,
    chart,
    reports,
    combining,
    problems,
    updates,
    formats,
  ] = topics;

  const steps = [
    {
      title: 'Choose a source',
      text: 'Open Collect and select one source from the list. If yours is missing, connect it and select Refresh sources.',
    },
    {
      title: 'Check the settings',
      text: 'The defaults, 2048 bits every 1 second, are a good start. Files go to Documents/RngKit unless you choose another folder.',
    },
    {
      title: 'Start, then stop',
      text: 'Select Start and watch the chart. Select Stop when you have enough samples; the session is saved for you.',
    },
  ];

  const sources = [
    {
      icon: 'usb',
      name: 'BitBabbler',
      kind: 'USB device',
      text: 'Needs device setup once. The only source with a fold setting.',
    },
    {
      icon: 'usb',
      name: 'TrueRNG',
      kind: 'USB device',
      text: 'Versions v1, v2, and v3. May need device setup once.',
    },
    {
      icon: 'chip',
      name: 'RDSEED',
      kind: 'Built into the processor',
      text: 'No setup. Listed only when your processor provides it.',
    },
    {
      icon: 'code',
      name: 'PseudoRNG',
      kind: 'Software',
      text: 'No setup and no device. Good for learning how the app works.',
    },
  ] as const;

  const metrics = [
    [
      copy.metrics.cumulativeZ,
      'How far the count of 1 bits is from an even split, for the whole session so far. Zero is an even split, positive means more 1 bits, and negative means more 0 bits.',
    ],
    [
      copy.metrics.onesShare,
      'The part of all bits so far that are 1. An even split is 0.5000.',
    ],
    [copy.metrics.samples, 'How many samples are saved in this session.'],
    [copy.metrics.elapsed, 'Time since the session started.'],
    [
      copy.metrics.overruns,
      'Times a sample took as long as the interval or longer. The next sample then starts at once. If this keeps growing, use a longer interval or a smaller sample size.',
    ],
  ];

  const update = $derived(appState.snapshot.update);

  let page: HTMLElement | undefined = $state();
  let activeId = $state<string>(quickStart.id);

  /** Marks the last topic whose heading has reached the top of the window. */
  function trackTopic(): void {
    const root = document.documentElement;
    if (root.scrollTop + root.clientHeight >= root.scrollHeight - 2) {
      // The last topics can be too short to reach the top.
      const focused = document.activeElement?.id;
      activeId = topics.some((topic) => topic.id === focused)
        ? focused!
        : formats.id;
      return;
    }
    const passed = topics.filter(({ id }) => {
      const heading = page?.querySelector(`#${id}`);
      return heading && heading.getBoundingClientRect().top < 120;
    });
    activeId = passed.at(-1)?.id ?? quickStart.id;
  }

  function goToTopic(event: MouseEvent, id: string): void {
    event.preventDefault();
    focusHeading(id);
  }

  function focusHeading(id: string): void {
    const heading = document.getElementById(id);
    heading?.focus({ preventScroll: true });
    heading?.scrollIntoView({ behavior: 'instant', block: 'start' });
  }

  onMount(() => {
    const id = appState.helpFocusId;
    appState.helpFocusId = null;
    if (!id) return;
    void tick().then(() => focusHeading(id));
  });
</script>

<svelte:window onscroll={trackTopic} />

<div
  class="help-page @container flex max-w-6xl flex-col gap-5"
  bind:this={page}
>
  <PageHeader title={copy.destinations.help} intro={copy.intro.help} />
  <div
    class="grid min-w-0 items-start gap-5 @[56rem]:grid-cols-[14rem_minmax(0,1fr)]"
  >
    <nav
      aria-label="On this page"
      class="card p-3 @[56rem]:sticky @[56rem]:top-5"
    >
      <p class="px-2 pb-2 text-sm font-semibold">On this page</p>
      <ul class="flex flex-wrap gap-1 @[56rem]:flex-col">
        {#each topics as topic (topic.id)}
          <li>
            <a
              href={'#' + topic.id}
              onclick={(event) => goToTopic(event, topic.id)}
              aria-current={activeId === topic.id ? 'location' : undefined}
              class={[
                'block rounded-md px-2 py-1.5 text-sm transition-colors',
                activeId === topic.id
                  ? 'bg-action-soft font-medium text-action-hover'
                  : 'text-text-muted hover:bg-surface-muted hover:text-text',
              ]}
            >
              {topic.title}
            </a>
          </li>
        {/each}
      </ul>
    </nav>
    <article class="flex min-w-0 flex-col gap-5 leading-relaxed">
      <HelpSection {...quickStart}>
        <ol class="grid gap-3 @[44rem]:grid-cols-3">
          {#each steps as step, index (step.title)}
            <li class="rounded-lg bg-surface p-4">
              <span
                class="flex size-7 items-center justify-center rounded-full bg-action text-sm font-semibold text-text-inverse"
                aria-hidden="true"
              >
                {index + 1}
              </span>
              <p class="mt-3 font-semibold">{step.title}</p>
              <p class="mt-1 text-sm text-text-muted">{step.text}</p>
            </li>
          {/each}
        </ol>
        <p>
          When a session ends, <strong>Open session folder</strong> in Session shows
          the saved files. Go to Reports to turn them into a spreadsheet.
        </p>
      </HelpSection>

      <HelpSection {...choosing}>
        <p>
          RngKit looks for sources when it opens and lists what it finds. Each
          session uses exactly one source. Nothing is selected automatically, so
          you always know where the data came from.
        </p>
        <ul class="grid gap-3 @[36rem]:grid-cols-2">
          {#each sources as source (source.name)}
            <li class="flex gap-3 rounded-lg border border-border p-4">
              <IconTile name={source.icon} />
              <div class="min-w-0">
                <p class="font-semibold">{source.name}</p>
                <p class="text-sm text-text-muted">{source.kind}</p>
                <p class="mt-1 text-sm">{source.text}</p>
              </div>
            </li>
          {/each}
        </ul>
        <p>
          If a device is disconnected, select <strong>Refresh sources</strong>
          and choose again. RngKit never switches to another source on its own.
        </p>
        <h3 class="mt-1 font-semibold">What fold means</h3>
        <p>
          Fold applies only to BitBabbler. Raw saves the bits exactly as the
          device sends them. Each step up reads twice as much raw data and
          merges it with XOR into the same sample size, so high folds take
          longer to read.
        </p>
        <ul class="flex flex-wrap gap-2" aria-label="Fold choices">
          {#each FOLD_OPTIONS as option (option.value)}
            <li
              class="rounded-md border border-border bg-surface px-3 py-1 text-sm"
            >
              {option.label}
            </li>
          {/each}
        </ul>
        <div class="mt-1 border-t border-border pt-5">
          <h3
            tabindex="-1"
            id="help-device-setup"
            class="scroll-mt-8 text-base font-semibold"
          >
            {copy.deviceSetup}
          </h3>
          <p class="mt-2">
            USB devices may need a driver on Windows, or permission on Linux.
            You do this once per computer. RngKit includes the files but never
            runs them: open the folder, then follow the guide for your system
            and device.
          </p>
          <div class="mt-3 w-max">
            <Button
              disabled={openingSetup}
              disabledReason={openingSetup ? copy.openingDeviceSetupFolder : ''}
              onclick={() => void openSetupFolder()}
            >
              <Icon name="folder" />
              {copy.openDeviceSetupFolder}
            </Button>
          </div>
          {#if setupError}
            <p class="mt-2 text-sm text-status-failed" role="alert">
              {setupError}
            </p>
          {/if}
        </div>
        <div class="flex flex-col gap-2">
          <details>
            <summary>Windows / BitBabbler</summary>
            <div class="space-y-3 p-4">
              <p>
                Use this only for a BitBabbler with USB ID
                <code>0403:7840</code>. Bind <strong>WinUSB</strong> to that device.
                Do not replace an arbitrary FTDI driver with WinUSB.
              </p>
              <ol class="list-decimal space-y-2 ps-5">
                <li>
                  Use <code>zadig-2.9.exe</code> from the device-setup kit, or the
                  same version from the official Zadig site. You need permission to
                  change the driver for this device. RngKit never starts Zadig.
                </li>
                <li>
                  Plug in the BitBabbler. In Zadig, enable Options → List All
                  Devices and select the BitBabbler interface
                  <code>0403:7840</code>.
                </li>
                <li>
                  Install WinUSB for that interface, not the FTDI VCP driver.
                </li>
                <li>
                  Unplug the device, wait a moment, then plug it in again.
                </li>
                <li>
                  In Collect, select <strong>Refresh sources</strong>, choose
                  the BitBabbler, then Start and Stop to confirm a session is
                  saved.
                </li>
              </ol>
            </div>
          </details>
          <details>
            <summary>Windows / TrueRNG3</summary>
            <div class="space-y-3 p-4">
              <p>
                Use this only for TrueRNG v1/v2/v3 with USB ID
                <code>04d8:f5fe</code>. Install the manufacturer CDC /
                <code>usbser</code> driver for that ID. Do not bind WinUSB to this
                device.
              </p>
              <ol class="list-decimal space-y-2 ps-5">
                <li>
                  Plug in the TrueRNG3 and select Refresh sources first. The
                  Windows driver package is not included in this kit.
                </li>
                <li>
                  If the device is unavailable, obtain the manufacturer package
                  from <code>https://github.com/euler357/TrueRNG</code>
                  (Windows_Drivers) and follow its installation instructions for this
                  device only. Download it in advance for offline setup. Keep the
                  INF and CAT together. RngKit never starts the installer.
                </li>
                <li>
                  Unplug the device, wait a moment, then plug it in again.
                </li>
                <li>
                  In Collect, select <strong>Refresh sources</strong>, choose
                  TrueRNG, then Start and Stop to confirm a session is saved.
                </li>
              </ol>
            </div>
          </details>
          <details>
            <summary>Ubuntu-Debian / BitBabbler</summary>
            <div class="space-y-3 p-4">
              <p>
                These steps only set USB permissions on Ubuntu or Debian with
                systemd/udev. The device-setup kit includes <code>
                  setup-rng-devices.sh
                </code>. Run it yourself; RngKit never starts it.
              </p>
              <ol class="list-decimal space-y-2 ps-5">
                <li>
                  From the kit <code>linux</code> folder, run
                  <code>
                    bash setup-rng-devices.sh --check --device bitbabbler --user
                    YOUR_USER
                  </code>
                  then the same command with sudo and without
                  <code>--check</code>.
                </li>
                <li>
                  The helper creates group <code>rngkit</code> if needed, adds
                  your login user, and installs
                  <code>/etc/udev/rules.d/60-rngkit-bitbabbler.rules</code> as a
                  root-owned 0644 file. It does not chmod the rules directory,
                  overwrite a different existing file, unload
                  <code>ftdi_sio</code>, or trigger every device.
                </li>
                <li>
                  The rule matches only USB device nodes <code>0403:7840</code>
                  with group <code>rngkit</code> and mode 0660:
                  <code>
                    {'SUBSYSTEM=="usb", ATTR{idVendor}=="0403", ATTR{idProduct}=="7840", MODE="0660", GROUP="rngkit"'}
                  </code>.
                </li>
                <li>
                  Log out and back in, reconnect the BitBabbler, then in Collect
                  select <strong>Refresh sources</strong>, choose the
                  BitBabbler, and Start and Stop to confirm a session is saved.
                </li>
              </ol>
            </div>
          </details>
          <details>
            <summary>Ubuntu-Debian / TrueRNG3</summary>
            <div class="space-y-3 p-4">
              <p>
                These steps only set tty permissions on Ubuntu or Debian with
                systemd/udev. RngKit configures serial settings; do not add OS
                serial hooks or a shared symlink. Run <code>
                  setup-rng-devices.sh
                </code> yourself; RngKit never starts it.
              </p>
              <ol class="list-decimal space-y-2 ps-5">
                <li>
                  From the kit <code>linux</code> folder, run
                  <code>
                    bash setup-rng-devices.sh --check --device truerng3 --user
                    YOUR_USER
                  </code>
                  then the same command with sudo and without
                  <code>--check</code>.
                </li>
                <li>
                  The helper uses group <code>rngkit</code> and installs
                  <code>/etc/udev/rules.d/60-rngkit-truerng3.rules</code> as a root-owned
                  0644 file. It leaves a different existing file unchanged.
                </li>
                <li>
                  The rule ignores ModemManager only for USB ID
                  <code>04d8:f5fe</code> and matches only that device's tty
                  nodes with group <code>rngkit</code> and mode 0660:
                  <code>
                    {'ACTION=="add", SUBSYSTEM=="usb", ENV{DEVTYPE}=="usb_device", ATTR{idVendor}=="04d8", ATTR{idProduct}=="f5fe", ENV{ID_MM_DEVICE_IGNORE}="1"'}
                  </code>
                  and
                  <code>
                    {'SUBSYSTEM=="tty", ATTRS{idVendor}=="04d8", ATTRS{idProduct}=="f5fe", ENV{ID_MM_PORT_IGNORE}="1", MODE="0660", GROUP="rngkit"'}
                  </code>.
                </li>
                <li>
                  Log out and back in, reconnect the TrueRNG3, then in Collect
                  select <strong>Refresh sources</strong>, choose TrueRNG, and
                  Start and Stop to confirm a session is saved.
                </li>
              </ol>
            </div>
          </details>
        </div>
        <p class="text-sm text-text-muted">
          The Linux steps have not been confirmed with real devices yet.
        </p>
      </HelpSection>

      <HelpSection {...collecting}>
        <dl class="grid gap-3 @[36rem]:grid-cols-2">
          <div class="rounded-lg bg-surface p-4">
            <dt class="font-semibold">Sample size</dt>
            <dd class="mt-1 text-sm">
              Bits read for each sample: a positive whole number divisible by 8,
              such as 8, 1024, or 2048.
            </dd>
          </div>
          <div class="rounded-lg bg-surface p-4">
            <dt class="font-semibold">Interval</dt>
            <dd class="mt-1 text-sm">
              Time between samples: whole seconds greater than 0, such as 1, 2,
              or 10.
            </dd>
          </div>
        </dl>
        <ul class="list-disc space-y-2 ps-5">
          <li>
            If a setting is not valid, <strong>Start</strong> shows what to correct
            and nothing is recorded.
          </li>
          <li>Settings are locked while a session is running.</li>
          <li>
            <strong>Stop</strong> lets the current sample finish, saves it, and closes
            the files. Wait for this to end.
          </li>
          <li>
            If you close the window during a session, RngKit asks first. Choose
            <strong>Keep collecting</strong> or <strong>Stop and exit</strong>.
          </li>
          <li>
            A stopped session cannot be continued. Select
            <strong>Start another session</strong> to record a new one.
          </li>
        </ul>
      </HelpSection>

      <HelpSection {...chart}>
        <p class="rounded-lg bg-action-soft px-4 py-3 font-medium">
          {copy.chart.boundary}
        </p>
        <div class="grid items-start gap-5 @[44rem]:grid-cols-2">
          <ZChartFigure />
          <div class="flex flex-col gap-3">
            <p>
              The line shows Z after each sample. It normally moves up and down
              around zero.
            </p>
            <p>
              The zero and ±1.96 lines are visual guides only. Crossing one is
              not an error, and staying inside is not proof of quality.
            </p>
          </div>
        </div>
        <h3 class="mt-1 font-semibold">The numbers in Monitoring</h3>
        <dl class="divide-y divide-border rounded-lg border border-border">
          {#each metrics as [name, meaning] (name)}
            <div
              class="grid gap-x-4 px-4 py-3 @[36rem]:grid-cols-[9rem_minmax(0,1fr)]"
            >
              <dt class="font-medium">{name}</dt>
              <dd class="text-sm text-text-muted">{meaning}</dd>
            </div>
          {/each}
        </dl>
        <p class="text-sm text-text-muted">
          Formula: Z = (2C − N) / √N, where N is the number of bits so far and C
          is how many of them are 1.
        </p>
        <h3 class="mt-1 font-semibold">Moving around the chart</h3>
        <ul class="list-disc space-y-2 ps-5">
          <li>
            Zoom or pan to look closer. The view then stays where you put it,
            and new samples are still recorded.
          </li>
          <li>
            <strong>Fit all</strong>, or a double-click on the chart, shows the
            whole session and follows new samples again.
          </li>
        </ul>
      </HelpSection>

      <HelpSection {...reports}>
        <ol class="list-decimal space-y-2 ps-5">
          <li>
            In Reports, select <strong>Choose input</strong> and pick a recording.
            Any file from a session folder works.
          </li>
          <li>
            Check the details. <strong>Report file</strong> is the name of the new
            XLSX file, saved next to the recording.
          </li>
          <li>
            Select <strong>Generate report</strong>, then open the report or its
            folder.
          </li>
        </ol>
        <p>
          Your recording is only read. If the report already exists, RngKit
          asks:
          <strong>Cancel</strong> keeps it and <strong>Replace</strong> overwrites
          it.
        </p>
        <h3 class="mt-1 font-semibold">What you can open</h3>
        <div class="overflow-x-auto rounded-lg border border-border">
          <table class="w-full text-left text-sm">
            <thead class="bg-surface text-text-muted">
              <tr>
                <th class="px-4 py-2 font-medium">Recording</th>
                <th class="px-4 py-2 font-medium">Pick</th>
                <th class="px-4 py-2 font-medium">Chart axis</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-border">
              <tr>
                <td class="px-4 py-2">Session folder</td>
                <td class="px-4 py-2">
                  <code>manifest.json</code>, CSV, or BIN
                </td>
                <td class="px-4 py-2">Recorded time</td>
              </tr>
              <tr>
                <td class="px-4 py-2">Combined file</td>
                <td class="px-4 py-2"><code>manifest.json</code> or CSV</td>
                <td class="px-4 py-2">Recorded time</td>
              </tr>
              <tr>
                <td class="px-4 py-2">Single CSV, current or legacy v3</td>
                <td class="px-4 py-2">The CSV</td>
                <td class="px-4 py-2">Recorded time</td>
              </tr>
              <tr>
                <td class="px-4 py-2">Single BIN, current or legacy v3</td>
                <td class="px-4 py-2">The BIN</td>
                <td class="px-4 py-2">
                  Sample number, because a BIN has no times
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </HelpSection>

      <HelpSection {...combining}>
        <p>
          Use Combine when one collection is split across several CSV files. You
          get one new file with all samples in time order.
        </p>
        <ol class="list-decimal space-y-2 ps-5">
          <li>
            Select <strong>Add files</strong> and choose the CSV files. Add more from
            other folders if you need to.
          </li>
          <li>
            Look at the state of each file. Use <strong>Remove</strong> on a
            file that does not fit, or <strong>Clear all</strong> to start over.
          </li>
          <li>
            Select <strong>Create combined file</strong>. Then select
            <strong>Generate XLSX</strong> for its report, or
            <strong>Open combined folder</strong> to see the files.
          </li>
        </ol>
        <div class="grid gap-3 @[36rem]:grid-cols-2">
          <div class="rounded-lg bg-surface p-4">
            <h3 class="font-semibold">Required</h3>
            <ul class="mt-2 list-disc space-y-1 ps-5 text-sm">
              <li>Same sample size and same interval, exactly</li>
              <li>Time ranges that do not overlap or touch</li>
              <li>CSV files; BIN files are not accepted</li>
            </ul>
          </div>
          <div class="rounded-lg bg-surface p-4">
            <h3 class="font-semibold">Allowed</h3>
            <ul class="mt-2 list-disc space-y-1 ps-5 text-sm">
              <li>Different sources or folds, labeled Mixed sources</li>
              <li>Current and legacy v3 CSV files together</li>
              <li>Gaps in time between files</li>
            </ul>
          </div>
        </div>
        <p>
          Values are joined as they are: never mixed with XOR and never
          resampled. Legacy files do not record a time zone, so RngKit reads
          their times in this computer's time zone.
        </p>
      </HelpSection>

      <HelpSection {...problems}>
        <div class="flex flex-col gap-2">
          <details>
            <summary>No sources appear</summary>
            <p>
              Check the USB connection and select
              <strong>Refresh sources</strong>. If the device is still missing,
              follow Device setup above. To try the app without a device, select
              PseudoRNG.
            </p>
          </details>
          <details>
            <summary>The source stopped during a session</summary>
            <p>
              Reconnect the device, select <strong>
                Start another session
              </strong>, then <strong>Refresh sources</strong>, and choose it
              again. RngKit does not reconnect or continue the old session.
            </p>
          </details>
          <details>
            <summary>Start says a setting is not valid</summary>
            <p>
              Sample size must be a whole multiple of 8. Interval must be a
              whole number of seconds, at least 1. Correct the field named in
              the message and select <strong>Start</strong> again.
            </p>
          </details>
          <details>
            <summary>The output folder is unavailable</summary>
            <p>
              The folder may have been moved, or its drive disconnected. Select
              <strong>Choose folder</strong> and pick another one.
            </p>
          </details>
          <details>
            <summary>A report bundle is incomplete</summary>
            <p>
              When a folder has a <code>manifest.json</code>, RngKit needs all
              the files that belong to it. A session needs both its BIN and its
              CSV. Restore the missing original file, then choose the input
              again.
            </p>
          </details>
          <details>
            <summary>Combine says the files are incompatible</summary>
            <p>
              Find the file marked in red. The usual causes are a different
              sample size, a different interval, or times that overlap another
              file. Two files with the same bits per second can still be
              incompatible. Remove that file; the originals do not change.
            </p>
          </details>
          <details>
            <summary>Where are my saved files?</summary>
            <p>
              Select <strong>Open working folder</strong> in Collect, Reports,
              or Combine. After a session, <strong>Open session folder</strong> goes
              straight to its files.
            </p>
          </details>
          <details>
            <summary>Something failed and I need to report it</summary>
            <p>
              In Collect, select <strong>Copy diagnostics</strong> in the What happened
              panel and paste the text into your message. It has the app version and
              error code, not your recorded data.
            </p>
          </details>
          <details>
            <summary>Keyboard and display options</summary>
            <p>
              Press Tab to move between controls and Enter or Space to use them.
              Choose a light or dark theme in the top bar. RngKit follows your
              system's reduced motion setting.
            </p>
          </details>
        </div>
      </HelpSection>

      <HelpSection {...updates}>
        <p class="font-medium">
          {copy.update.installed(update.currentVersion)}
        </p>
        <p>{copy.update.privacy}</p>
        <p>{copy.update.where}</p>
      </HelpSection>

      <HelpSection {...formats}>
        <p>You do not need this to use RngKit. It is here for reference.</p>
        <details>
          <summary>Show file formats, version, and diagnostic codes</summary>
          <div class="space-y-3 p-4">
            <ul class="list-disc space-y-2 ps-5">
              <li>
                A native session contains a same-stem BIN, CSV, and
                <code>manifest.json</code>.
              </li>
              <li>
                A current CSV has a seven-column header and RFC 3339 timestamps.
                A legacy v3 CSV has no header and uses compact rows such as
                <code>YYYYMMDDTHHMMSS,&lt;ones&gt;</code>. Reports also accepts
                standalone current or legacy BIN files when their filenames
                contain valid metadata.
              </li>
              <li>
                A canonical flat legacy concatenation CSV has a <code>
                  _concat_
                </code>
                stem and no manifest. It is read-only input; reports use its recorded
                timestamps.
              </li>
              <li>
                A derived bundle contains a same-stem CSV and manifest. Schema-1
                <code>legacy_csv_concatenation</code> bundles remain supported.
                Homogeneous Combine output uses schema 2
                <code>csv_concatenation</code>; mixed output uses schema 3 with
                the same kind.
              </li>
            </ul>
            <p>RngKit application {update.currentVersion}.</p>
            <p>
              Library revision <code>{RNGKIT_CORE_REVISION}</code>.
            </p>
            <p>Stable error codes shown in diagnostics:</p>
            <ul
              class="flex flex-wrap gap-x-3 gap-y-1"
              aria-label="Stable error codes"
            >
              {#each ERROR_CODES as code (code)}
                <li><code>{code}</code></li>
              {/each}
            </ul>
          </div>
        </details>
      </HelpSection>
    </article>
  </div>
</div>

<style>
  .help-page :global(:is(h2, h3, a, summary):focus-visible) {
    outline: 2px solid var(--color-text);
    outline-offset: 4px;
  }
  .help-page code {
    border-radius: var(--radius-sm);
    background: var(--color-surface-muted);
    padding: 0.1em 0.35em;
    font-size: 0.9em;
    overflow-wrap: anywhere;
  }
  .help-page details {
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
  }
  .help-page summary {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    cursor: pointer;
    border-radius: var(--radius-md);
    padding: 0.75rem 1rem;
    font-weight: 500;
    list-style: none;
  }
  .help-page summary:hover {
    background: var(--color-surface);
  }
  .help-page summary::after {
    content: '';
    width: 0.5rem;
    height: 0.5rem;
    flex-shrink: 0;
    border-right: 2px solid var(--color-text-muted);
    border-bottom: 2px solid var(--color-text-muted);
    transform: rotate(45deg);
    transition: transform 0.15s;
  }
  .help-page details[open] > summary::after {
    transform: rotate(-135deg);
  }
  .help-page details > p {
    padding: 0.25rem 1rem 1rem;
  }
</style>
