# パチッと暗算！（PachiMath）公式Webサイト

`https://floppy26p.github.io/pachitto-anzan-website/` に公開するための静的Webサイト一式です（`airreader-website` と同一構成）。

## ファイル構成

- `index.html` — アプリ紹介トップページ（3Dトイテンキー体験デモ付き）
- `privacy-policy.html` — プライバシーポリシー（App Store Connect 登録用）
- `support.html` — サポート・使い方・FAQ・VOICEVOXクレジット（App Store Connect 登録用）
- `style.css` — トイ・ポップ 3D デザインシステム
- `app.js` — 3Dトイテンキー体験デモ＆Web Audio 打鍵音シンセサイザー
- `contact.js` — スパムボット対策の連絡先メール起動スクリプト（`floppy26p@gmail.com`）
- `assets/app-icon.png` — アプリアイコン

## GitHub Pages への公開手順（`airreader-website` と同じ方式）

1. GitHub で新規リポジトリ `floppy26p/pachitto-anzan-website`（Public）を作成
2. このフォルダを push：
   ```bash
   cd pachitto-anzan-website
   git init -b main
   git add .
   git commit -m "Initial commit: PachittoAnzan official website"
   git remote add origin https://github.com/floppy26p/pachitto-anzan-website.git
   git push -u origin main
   ```
3. GitHub リポジトリの **Settings → Pages** で Source を **Deploy from a branch**、`main` / `/ (root)` に設定
4. 公開される URL（App Store Connect にそのまま設定可能）：
   - 公式サイト：`https://floppy26p.github.io/pachitto-anzan-website/`
   - プライバシーポリシー URL：`https://floppy26p.github.io/pachitto-anzan-website/privacy-policy.html`
   - サポート URL：`https://floppy26p.github.io/pachitto-anzan-website/support.html`

## `floppy26p.github.io` トップページへのカード追加スニペット

`floppy26p/floppy26p.github.io` リポジトリの `assets/pachitto-anzan-icon.png` に `assets/app-icon.png` をコピーし、`index.html` の `.apps-grid` 内に以下を追加すると、AirReader と並んで表示されます（`01 APP` → `02 APPS` も更新）：

```html
<article class="app-card glass">
    <div class="app-card__top">
        <img src="assets/pachitto-anzan-icon.png" alt="パチッと暗算！ アプリアイコン" class="app-card__icon" width="64" height="64">
        <div>
            <h3 class="app-card__name">パチッと暗算！</h3>
            <span class="app-card__platform">iPhone</span>
        </div>
    </div>

    <p class="app-card__desc">
        押すたび気持ちいい3Dおもちゃテンキーと応援キャラ「たまモッチ」で、5つの暗算種目×20級〜二十段を毎日楽しく練習できる小学生向け暗算アプリ。
    </p>

    <div class="app-card__tags" aria-label="主な特徴">
        <span class="tag">3Dトイテンキー</span>
        <span class="tag">5種目×20級〜二十段</span>
        <span class="tag">バナー広告なし</span>
        <span class="tag">買い切りプレミアム</span>
    </div>

    <div class="app-card__actions">
        <a href="https://floppy26p.github.io/pachitto-anzan-website/" class="btn btn--primary">公式サイトを見る</a>
        <!-- App Store 公開後にリンクを追加 -->
    </div>
</article>
```
