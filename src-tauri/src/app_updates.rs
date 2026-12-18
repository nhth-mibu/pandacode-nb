//! PandaCode's own updates (the updater runs in `src/app-updates.ts`).

use serde::Serialize;

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct AppUpdateConfig {
    check_supported: bool,
    upstream_only: bool,
    install_supported: bool,
    releases_url: Option<String>,
}

#[tauri::command]
pub fn app_update_config(app: tauri::AppHandle) -> AppUpdateConfig {
    let plugins = &app.config().plugins.0;
    let check_supported = plugins
        .get("updater")
        .and_then(|updater| updater["endpoints"].as_array())
        .is_some_and(|endpoints| !endpoints.is_empty());
    let updates = plugins.get("pandacodeUpdates");
    let upstream_only = updates.is_some_and(|settings| settings["upstreamOnly"] == true);
    let releases_url = updates
        .and_then(|updates| updates["releasesUrl"].as_str())
        .map(str::to_owned);
    AppUpdateConfig {
        check_supported,
        upstream_only,
        install_supported: check_supported && !upstream_only && app_update_install_supported(),
        releases_url,
    }
}

/// On Linux the updater replaces $APPIMAGE or the running executable. A distro
/// package or an unpacked AppImage can check for updates but cannot install them.
#[tauri::command]
pub fn app_update_install_supported() -> bool {
    install_supported(
        cfg!(target_os = "linux"),
        std::env::var_os("APPIMAGE").is_some_and(|path| !path.is_empty()),
    )
}

fn install_supported(linux: bool, appimage: bool) -> bool {
    !linux || appimage
}

#[cfg(test)]
mod tests {
    use super::install_supported;

    #[test]
    fn linux_installs_only_over_an_appimage() {
        assert!(install_supported(false, false));
        assert!(install_supported(true, true));
        assert!(!install_supported(true, false));
    }
}
