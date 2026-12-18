# Forza Horizon 6 Randomiser
(or Forza Horizon 6 Randomizer if you speak American English)

[![Tests](https://github.com/m4st3rp/ForzaHorizon6Randomiser/actions/workflows/test.yml/badge.svg)](https://github.com/m4st3rp/ForzaHorizon6Randomiser/actions/workflows/test.yml)
[![Deploy](https://github.com/m4st3rp/ForzaHorizon6Randomiser/actions/workflows/deploy.yml/badge.svg)](https://github.com/m4st3rp/ForzaHorizon6Randomiser/actions/workflows/deploy.yml)

*Disclaimer: This code was mostly written by an AI and has not been thoroughly checked by a human.*

[**Click here to use the Randomiser**](https://m4st3rp.github.io/ForzaHorizon6Randomiser/)

A web-based tool built with SvelteKit to randomly generate event constraints for Forza Horizon 6. Whether you are looking for a unique racing challenge or simply want variety in your cruising, this tool provides endless possible combinations for your next session.

## Features

- **Grouped Categories**: Customise your experience by selecting categories from three distinct groups:
    - **Car**: Class, type, country, manufacturer, year, value, drivetrain, and more.
    - **Track**: Track name, type/subtype, laps, season, weather, and time of day.
    - **Horizon Play** and **PR Stunts**: Play/event constraints and stunt names/types.
- **Presets and custom selection**: Use presets such as *Racing*, *Cruising*, *Authentic*, *Cars*, *Tracks*, or *Stunts*, or select categories individually.
- **Collection filtering**: Include or exclude cars by acquisition source to better match your garage.
- **Roll settings**: Request 1–12 outputs per category, restrict the lap range (1–50), and avoid duplicate combinations across outputs (enabled by default). Related car, race, and stunt choices are compatible within each output. Derived choices are weighted by the number of eligible underlying records after filters; standalone options are equally likely. Unique mode samples complete combinations without replacement, so individual category values may repeat. If the eligible combination pool is smaller than requested, the exact number returned and the shortfall are reported.
- **Locks**: Lock individual results (or all current results) and reroll the rest.
- **Custom categories**: Define your own named categories and option lists. These are personal settings, not edits to the bundled game data.
- **Save and transfer settings**: Settings are saved in this browser when available. Export settings as JSON, validate and import a JSON settings document, or create/copy a share URL. Shared settings include the seed and language as well as roll settings and custom categories.

## Using and sharing results

Choose categories and any car acquisition filters, set the number of outputs and optional lap/uniqueness rules, then select **Roll**. Use locks to keep results while rolling again. The share link represents the current settings and seed, not a snapshot of displayed results. Someone opening it gets the same roll only while using the same bundled data and application logic.

Opening a valid settings URL takes precedence over saved browser settings for that session. It does not silently overwrite the saved settings; use **Save these settings to this browser** if you want to keep them locally. Normal settings changes are persisted in browser local storage where available. Imported settings are validated before they are applied.

**Privacy and limitations:** A share URL contains its settings in an encoded query parameter; it is not encrypted or private. Anyone with the URL can inspect or forward its contents, so do not put sensitive information in custom category names or values. The application has no server-side user account or synchronization. Results are generated from the data bundled with the deployed site, not live game data. A seed is deterministic for the same settings, data, and engine version, but results can change when bundled data or randomizer logic changes. Shared URLs can be too long for browser or messaging-service limits; use JSON export/import to transfer settings instead (it does not share a result snapshot).

The interface supports English and German. Some German terms and event names are supported by official FH6 web sources; other labels are editorial or remain in English where a translation has not been verified. See `src/lib/i18n/README.md` for sources and limitations. Web wording is not necessarily identical to the in-game menus.

## Data Configuration

The randomiser is entirely data-driven. All configuration is stored in the `static/data/` directory as CSV files.

### Primary Data Files

- **`cars.csv`**: The master list of vehicles.
    - *Columns*: `Make`, `Car Name`, `Car Type`, `Car Class`, `Country`, `Collection`, `Add-Ons`.
- **`races.csv`**: All available race events and routes.
    - *Columns*: `Name`, `Type`, `Subtype`.
- **`car_type_mapping.csv`**: Maps granular car types to broader categories.
    - *Columns*: `Car_Type`, `Category`.

### Standalone Categories

Simple, single-column CSVs (with a `Value` header) define options for categories like `weather.csv`, `season.csv`, `car_class.csv`, and `drivetrain.csv`. Adding a new option is as simple as adding a new line to the corresponding file.

## Technical Stack

This project is built using modern web technologies to ensure a fast and responsive experience:

- **Svelte 5**: Utilising the latest "Runes" API (`$state`, `$derived`) for efficient reactivity.
- **Tailwind CSS v4**: For high-performance, utility-first styling.
- **Vite**: The underlying build tool and development server.
- **TypeScript**: Ensuring code reliability and better developer experience.
- **Vitest & Playwright**: Comprehensive testing suite covering unit, component, and end-to-end scenarios.

### Automated Car Data Updates

The application pulls car data directly from the **Official Forza Horizon 6 Car List**.

To refresh the car data with the latest additions from the official website, run:

```sh
pnpm run update-cars
```

This script fetches the official page at `https://forza.net/fh6cars`. Before writing, it requires a successful HTTP response, the expected seven table headers, non-empty make/name/type/class/country fields, well-formed rows, and at least 100 cars (and at least 80% of the current list). It stages both output files and restores the originals if a replacement fails. The source date may be a day (`Updated 5 Dec 2026`, stored as `2026-12-05`) or a month (`Updated November 2026`, stored at month precision as `2026-11`). Identical car data does not produce a date-only update; an unavailable source date is preserved when the cars have not changed.

The **Update car data** GitHub Actions workflow runs daily or via **Actions → Update car data → Run workflow**. It commits only `static/data/cars.csv` and `static/data/data_date.txt`; the same run explicitly builds and deploys a changed list to GitHub Pages (the default `GITHUB_TOKEN` push does not start another push workflow). Both the regular Pages workflow and this update workflow use the same job-level `pages` concurrency lock, held from checkout/build through deployment. Each checks out the latest `main` only after acquiring that lock, so concurrent pushes do not let an older build overwrite a newer deployment. GitHub allows one running and one pending job per concurrency group; a newer pending run may replace an older pending run, but it checks out current `main` when it acquires the lock. The updater retains its separate workflow-level lock to prevent overlapping update/commit runs. Repository Actions settings must allow GitHub Actions to create and approve commits, and the repository must have Pages configured for GitHub Actions. The workflow token needs contents write and Pages deployment permissions. Validation or build/deploy failures are visible in the Actions run; after a failure, inspect the logs and rerun once the cause is fixed. No invalid response is committed or deployed.

Pages artifact visibility can lag behind a successful upload. Both deployment workflows retry failed deployment steps after 15 and 60 seconds; the final failure still fails the job. Artifacts have a unique name per workflow run and attempt, so rerunning a job does not reuse an older artifact. See [actions/deploy-pages#451](https://github.com/actions/deploy-pages/issues/451).

Only the car list is refreshed automatically by this workflow. Other bundled categories (including races, stunts, and option lists) depend on the repository's current static data and may not reflect later game updates. Check the displayed data date and report stale or incorrect data through the linked GitHub issue tracker.

## Local Development

If you wish to run the project locally or contribute:

1. **Install Dependencies**:
   ```sh
   pnpm install
   ```

2. **Start Development Server**:
   ```sh
   pnpm run dev
   ```

3. **Run Tests**:
   ```sh
   pnpm run test        # Unit & Component tests
   pnpm run test:e2e    # End-to-End tests
   ```

4. **Build for Production**:
   ```sh
   pnpm run build
   ```
