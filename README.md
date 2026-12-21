# Silans IG Check

**Voice Next Door · v2.0.0 · Chrome / Opera GX / Edge · RU / EN**

Compare your own Instagram followers and following in a desktop browser. Review handles in a local panel and confirm a group of up to ten unfollows. The extension uses the Instagram website in English or Russian.

[Download the extension ZIP](./downloads/SilansIGCheck-2.0.0.zip) · [Инструкция на русском](#установка)

## Install

1. Extract the ZIP into a permanent folder. If you downloaded the full repository, use its `extension/` folder.
2. Open `chrome://extensions`, `opera:extensions` or `edge://extensions`. Enable developer mode and choose **Load unpacked**. Select the folder containing `manifest.json`.
3. Sign in to Instagram normally and open your own profile. Wait for **Edit profile**, then open the extension panel.
4. Open **Followers** and start scanning. Keep the tab active and check the exact follower count. Open **Following** in the same tab after scrolling finishes.

| Highlight | Meaning |
| --- | --- |
| Green | The handle appears in both lists. |
| Orange | The scan reached the end, the total matched, and this handle was absent. |
| Blue dashed | The scan is unverified. Batch actions are disabled. |

Check every handle before confirming. Renamed accounts and recent follow changes can affect results. Unfollows are real. **Stop** or **Esc** prevents subsequent clicks. Completed actions remain in effect. Following a private account again can require approval. Automated actions may trigger platform restrictions. If Instagram shows a warning or the result is unclear, stop and check manually.

## Установка

1. Распакуй [ZIP расширения](./downloads/SilansIGCheck-2.0.0.zip) в постоянную папку. Если скачал весь репозиторий, используй папку `extension/`.
2. Открой `opera:extensions`, `chrome://extensions` или `edge://extensions`. Включи режим разработчика и нажми «Загрузить распакованное расширение». Выбери папку с `manifest.json`.
3. Открой свой профиль Instagram. Дождись кнопки «Редактировать профиль» и запусти панель через значок расширения.
4. Открой «Подписчики» и нажми «Собрать подписчиков». Дождись конца прокрутки и сверь точное число. В той же вкладке открой «Подписки».

Зелёным отмечены взаимные подписки, оранжевым — ники, которых нет в собранном списке при совпадении счётчика. Синий пунктир означает неполную сверку. В этом случае очередь недоступна.

В очереди до десяти аккаунтов. Проверь ники перед подтверждением. Кнопка «Стоп» или Esc останавливает следующие нажатия. Уже выполненные отписки сохраняются. Для повторной подписки на закрытый профиль может потребоваться одобрение. При предупреждении Instagram остановись и проверь результат вручную.

## Privacy and permissions

The extension uses `activeTab` and `scripting` when you open its panel. Handles are kept in tab memory for up to 30 minutes and cleared on reset, closing the panel, reloading or leaving the profile. The extension does not read cookies, request passwords or send lists to the developer. Confirmed actions use Instagram’s own controls.

## Tests

Use Node.js 22 or newer. Run `npm install` and `npm test` in the repository root. The tests use synthetic pages in jsdom. They do not contact Instagram. Live UI changes may affect compatibility.

SHA-256 of `SilansIGCheck-2.0.0.zip`

```
66f8e64399c3769ee8a0be6c58d96d5a69a9ac21fe2fb7e3cf6ba3f2afafa992
```

Independent project by [Voice Next Door](https://voice-next-door.netlify.app/). Unaffiliated with Instagram or Meta.
