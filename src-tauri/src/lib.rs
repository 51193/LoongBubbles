use tauri::{
    menu::{Menu, MenuItem},
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    Manager, PhysicalPosition,
};

fn place_window_bottom_right(window: &tauri::WebviewWindow) {
    if let Ok(Some(monitor)) = window.current_monitor() {
        let size = monitor.size();
        let win_size = window.outer_size().unwrap_or(tauri::PhysicalSize {
            width: 360,
            height: 340,
        });
        let margin_x = 40i32;
        let margin_y = 64i32;
        let x = (size.width as i32 - win_size.width as i32 - margin_x).max(20);
        let y = (size.height as i32 - win_size.height as i32 - margin_y).max(20);
        let _ = window.set_position(PhysicalPosition::new(x, y));
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            if let Some(window) = app.get_webview_window("main") {
                place_window_bottom_right(&window);
            }

            // Build system tray menu (works cleanly on Windows & Linux Ayatana)
            let show_item = MenuItem::with_id(app, "show", "召唤重岳龙泡泡", true, None::<&str>)?;
            let hide_item = MenuItem::with_id(app, "hide", "隐藏到托盘", true, None::<&str>)?;
            let reset_item = MenuItem::with_id(app, "reset_pos", "回到屏幕右下角", true, None::<&str>)?;
            let top_item = MenuItem::with_id(app, "toggle_top", "切换窗口置顶", true, None::<&str>)?;
            let quit_item = MenuItem::with_id(app, "quit", "退出", true, None::<&str>)?;

            let menu = Menu::with_items(
                app,
                &[&show_item, &hide_item, &reset_item, &top_item, &quit_item],
            )?;

            let mut tray_builder = TrayIconBuilder::new()
                .menu(&menu)
                .tooltip("重岳龙泡泡 · LoongBubbles")
                .on_menu_event(|app, event| {
                    let Some(window) = app.get_webview_window("main") else {
                        return;
                    };
                    match event.id.as_ref() {
                        "show" => {
                            let _ = window.show();
                            let _ = window.set_focus();
                        }
                        "hide" => {
                            let _ = window.hide();
                        }
                        "reset_pos" => {
                            place_window_bottom_right(&window);
                            let _ = window.show();
                        }
                        "toggle_top" => {
                            if let Ok(is_top) = window.is_always_on_top() {
                                let _ = window.set_always_on_top(!is_top);
                            }
                        }
                        "quit" => {
                            app.exit(0);
                        }
                        _ => {}
                    }
                })
                .on_tray_icon_event(|tray, event| {
                    if let TrayIconEvent::Click {
                        button: MouseButton::Left,
                        button_state: MouseButtonState::Up,
                        ..
                    } = event
                    {
                        let app = tray.app_handle();
                        if let Some(window) = app.get_webview_window("main") {
                            let _ = window.show();
                            let _ = window.set_focus();
                        }
                    }
                });

            if let Some(icon) = app.default_window_icon() {
                tray_builder = tray_builder.icon(icon.clone());
            }

            let _tray = tray_builder.build(app)?;
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running LoongBubbles");
}
