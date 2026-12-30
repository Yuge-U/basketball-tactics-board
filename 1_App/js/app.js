// 半面コートをFIBA寸法比の15m×14mで扱う論理サイズを定義します。
const HALF_COURT = { width: 1050, height: 980 };
// 全面コートをFIBA寸法比の28m×15mで扱う論理サイズを定義します。
const FULL_COURT = { width: 1120, height: 600 };
// スローイン配置に使うコート外周の論理余白を定義します。
const COURT_OUTER_MARGIN = 60;
// コートへ表示する著作権表記です。
const COPYRIGHT_TEXT = "© 2026 Yuge-U. All rights reserved.";
// v8の半面コート論理サイズを移行処理用に定義します。
const V8_HALF_COURT = { width: 1280, height: 760 };
// v6までの半面コート論理サイズを移行処理用に定義します。
const V6_HALF_COURT = { width: 1400, height: 760 };
// v4の半面コート論理サイズを移行処理用に定義します。
const PREVIOUS_HALF_COURT = { width: 980, height: 840 };
// v2からv3の半面コート論理サイズを移行処理用に定義します。
const V2_HALF_COURT = { width: 900, height: 840 };
// 初期版の半面コート論理サイズを移行処理用に定義します。
const LEGACY_HALF_COURT = { width: 1000, height: 600 };
// 旧版の全面コート論理サイズを移行処理用に定義します。
const LEGACY_FULL_COURT = { width: 1200, height: 700 };
// 保存データの構造バージョンを定義します。
const SCHEMA_VERSION = 18;
// 選手マーカーの大・中・小サイズを定義します。
const PLAYER_SIZES = {
  // 旧「小」を新しい「大」として使います。
  large: { radius: 17, fontSize: 15, lineWidth: 3 },
  // 新しい「大」より一段小さい中サイズです。
  medium: { radius: 14, fontSize: 12, lineWidth: 2.5 },
  // 密集した配置でも重なりにくい小サイズです。
  small: { radius: 11, fontSize: 10, lineWidth: 2 }
};

// 選手サイズ名を利用可能な値へ補正します。
function normalizePlayerSize(value) {
  // 定義済みサイズならその値を返します。
  if (PLAYER_SIZES[value]) {
    // 有効なサイズ名を返します。
    return value;
  }
  // 未定義の場合は標準サイズの中へ戻します。
  return "medium";
}

// 現在選択中の選手表示設定を返します。
function getPlayerStyle() {
  // 状態のサイズ名を補正して画面上の見た目サイズを取得します。
  const displayStyle = PLAYER_SIZES[normalizePlayerSize(state?.playerSize)];
  // コート種別や表示倍率にかかわらず同じピクセル寸法になるよう論理値へ戻します。
  const displayScale = Math.max(0.01, Number(viewport?.scale) || 1);
  // iPhone幅では同じサイズ区分を保ちながらタッチ画面へ収まる寸法にします。
  const deviceScale = mobileLayoutEnabled && window.innerWidth <= 600 ? 0.78 : 1;
  // Canvas拡大縮小後も一定に見える描画設定を返します。
  return {
    radius: displayStyle.radius * deviceScale / displayScale,
    fontSize: displayStyle.fontSize * deviceScale / displayScale,
    lineWidth: displayStyle.lineWidth * deviceScale / displayScale
  };
}

// 現在選択中の選手半径を返します。
function getPlayerRadius() {
  // 選手表示設定から半径を返します。
  return getPlayerStyle().radius;
}

// 速度設定を利用可能な範囲へ補正します。
function normalizeSpeed(value) {
  // 数値へ変換します。
  const parsed = Number(value);
  // 数値でない場合は標準速度を返します。
  if (!Number.isFinite(parsed)) {
    // 標準速度を返します。
    return 1;
  }
  // 0.25刻みに丸めて最小値と最大値の範囲へ収めます。
  return Math.max(MIN_SPEED, Math.min(MAX_SPEED, Math.round(parsed * 4) / 4));
}
// ボールの大・中・小サイズを定義します。従来サイズを大として扱います。
const BALL_SIZES = {
  large: 13,
  medium: 10,
  small: 8
};

// ボールサイズ名を利用可能な値へ補正します。
function normalizeBallSize(value) {
  return BALL_SIZES[value] ? value : "medium";
}

// コート種別や拡大率にかかわらずボールを同じ画面サイズにします。
function getBallRadius() {
  const displayScale = Math.max(0.01, Number(viewport?.scale) || 1);
  const deviceScale = mobileLayoutEnabled && window.innerWidth <= 600 ? 0.78 : 1;
  return BALL_SIZES[normalizeBallSize(state?.ballSize)] * deviceScale / displayScale;
}
// コーンの描画幅を定義します。
const CONE_WIDTH = 34;
// コーンの描画高さを定義します。
const CONE_HEIGHT = 42;
// 速度設定の最小値を定義します。
const MIN_SPEED = 0.5;
// 速度設定の最大値を定義します。
const MAX_SPEED = 2;
// コート上へ配置するテキストの標準サイズを定義します。
const TEXT_FONT_SIZE = 34;
// 指の小さな揺れを移動とみなさない画面上の距離（CSS px）です。
const TEXT_TAP_SLOP = 8;
// 配置テキストで選べる一般的なフォントを定義します。
const TEXT_FONTS = {
  gothic: {
    label: "ゴシック",
    family: '"Noto Sans JP", "Yu Gothic UI", "Yu Gothic", sans-serif'
  },
  mincho: {
    label: "明朝",
    family: '"Noto Serif JP", "Yu Mincho", "Hiragino Mincho ProN", serif'
  },
  rounded: {
    label: "丸ゴシック",
    family: '"Arial Rounded MT Bold", "Hiragino Maru Gothic ProN", "Yu Gothic", sans-serif'
  },
  arial: {
    label: "Arial",
    family: 'Arial, Helvetica, sans-serif'
  },
  times: {
    label: "Times",
    family: '"Times New Roman", Times, serif'
  },
  handwritten: {
    label: "手書き風",
    family: '"Comic Sans MS", "Bradley Hand", "Yu Gothic", cursive'
  }
};

// フォント名を利用可能な値へ補正します。
function normalizeTextFont(value) {
  return TEXT_FONTS[value] ? value : "gothic";
}

// コート向きを0度・90度・180度・270度のいずれかへ補正します。
function normalizeCourtRotation(value) {
  const normalized = ((Number(value) % 360) + 360) % 360;
  return [0, 90, 180, 270].includes(normalized) ? normalized : 0;
}

// 自動保存に使うキーを定義します。
const AUTOSAVE_KEY = "basketball-tactics-autosave-v1";
// 容量の大きい取込動画を端末内へ保存するIndexedDB名です。
const MEDIA_DATABASE_NAME = "basketball-tactics-media-v1";
const MEDIA_STORE_NAME = "assets";
// 作戦ライブラリに使うキーを定義します。
const LIBRARY_KEY = "basketball-tactics-library-v1";
// OneDrive作戦本体を端末へ先読み保存するIndexedDBです。
const LIBRARY_CACHE_DATABASE_NAME = "basketball-tactics-library-cache-v1";
const LIBRARY_CACHE_STORE_NAME = "libraries";
// この時間を過ぎたキャッシュは表示に使いながらバックグラウンド更新します。
const LIBRARY_CACHE_MAX_AGE = 2 * 60 * 1000;
// モバイル表示の選択を端末ごとに保持するキーです。
const MOBILE_LAYOUT_KEY = "basketball-tactics-mobile-layout-v1";
// 利用者が編集できる保存フォルダ一覧を端末へ保持します。
const SAVE_FOLDERS_KEY = "basketball-tactics-save-folders-v1";
// 初回だけ表示する従来の保存フォルダ一覧です。以後は自由に編集できます。
const DEFAULT_SAVE_FOLDERS = Object.freeze([
  "Shared",
  "U12/Offense",
  "U12/Defense",
  "U12/SLOB",
  "U12/BLOB",
  "U12/Practice",
  "U15/Offense",
  "U15/Defense",
  "U15/SLOB",
  "U15/BLOB",
  "U15/Practice"
]);
// 配布版の画面・バックアップ・キャッシュで共通利用するアプリバージョンです。
const APP_VERSION = "v66";
// 利用規約は、この値を変更すると同意済み端末にも再表示されます。
// ネイティブ版の明示フラグまたは既存のiOS認証ブリッジでアプリ版を識別し、通常のWeb/PWA版とは分離します。
const NATIVE_CANVAS_TERMS = window.ZeroOneAppStoreBuild === true || typeof window.ZeroOneNativeClient === "function";
// アプリ版のみ改定し、Web版の規約バージョンと既存同意は変更しません。
const TERMS_VERSION = NATIVE_CANVAS_TERMS ? "1.1" : "1.0";
// 操作ガイドは、この値を変更すると完了済み端末にも再表示されます。
const GUIDE_VERSION = "1.0";
const TERMS_STORAGE_KEY = "basketball-tactics-terms-v1";
const GUIDE_STORAGE_KEY = "basketball-tactics-guide-v1";
const BACKUP_FORMAT = "basketball-tactics-board-backup";
const BACKUP_FORMAT_VERSION = 1;
const MAX_BACKUP_FILE_BYTES = 50 * 1024 * 1024;
const GUIDE_PAGES = [
  {
    icon: "⌂",
    title: "ホーム画面へ追加",
    body: "このアプリは、ブラウザからホーム画面へ追加すると、通常のアプリのようにすぐ起動できます。\n\niPadやiPhoneでは、Safariの共有ボタンから「ホーム画面に追加」を選択してください。\n\nすでにホーム画面から起動している場合は、この手順は不要です。"
  },
  {
    icon: "☁",
    title: "OneDriveへ接続",
    body: "作戦データを保存するため、MicrosoftアカウントでOneDriveへ接続します。\n\n保存先は、ログインした利用者本人のOneDriveです。他の利用者や開発者のOneDriveへ保存されることはありません。"
  },
  {
    icon: "＋",
    title: "新しい作戦を作成",
    body: "「新しい作戦」から作戦作成を開始します。\n\nコート上にオフェンス、ディフェンス、ボール、コーン、文字などを配置できます。"
  },
  {
    icon: "→",
    title: "選手やボールを動かす",
    body: "コート上の選手やボールを移動させ、移動線、パス、ドリブル、スクリーンなどを追加します。"
  },
  {
    icon: "▣",
    title: "STEPを追加",
    body: "動きを作成したら、STEPを追加して状態を記録します。\n\nSTEPを重ねることで、複数の動きを連続した作戦として作成できます。"
  },
  {
    icon: "▶",
    title: "作戦を保存・再生",
    body: "完成した作戦は、自分のOneDriveへ保存できます。\n\n作成したSTEPは、連続再生またはコマ送りで確認できます。"
  },
  {
    icon: "⇩",
    title: "定期的にバックアップ",
    body: "大切な作戦は、設定画面の「一括バックアップ」から定期的に保存してください。\n\nバックアップファイルがあれば、端末変更時やデータトラブル時に作戦をまとめて復元できます。"
  }
];

// 保存フォルダ名をOneDriveの階層パスとして扱える形へ整えます。
function normalizeSaveFolderPath(value) {
  const raw = String(value || "").replace(/\\/g, "/").trim().replace(/^\/+|\/+$/g, "");
  if (!raw) return "";
  return raw.split("/").map((segment) => segment.trim()).join("/");
}

// 保存フォルダ名が安全に利用できるか確認します。
function validateSaveFolderPath(value) {
  const normalized = normalizeSaveFolderPath(value);
  if (!normalized) return { valid: false, value: "", message: "フォルダ名を入力してください。" };
  if (normalized.length > 120) return { valid: false, value: normalized, message: "フォルダ名は120文字以内にしてください。" };
  const segments = normalized.split("/");
  if (segments.some((segment) => !segment)) {
    return { valid: false, value: normalized, message: "「/」の前後にフォルダ名を入力してください。" };
  }
  if (segments.some((segment) => segment === "." || segment === "..")) {
    return { valid: false, value: normalized, message: "「.」と「..」はフォルダ名に使用できません。" };
  }
  if (segments.some((segment) => /["*:<>?\\|]/.test(segment) || /[.\s]$/.test(segment))) {
    return { valid: false, value: normalized, message: "フォルダ名に使用できない文字、または末尾のピリオド・空白が含まれています。" };
  }
  return { valid: true, value: normalized, message: "" };
}

// 重複や不正値を除いた保存フォルダ一覧を返します。
function normalizeSaveFolderList(values) {
  const folders = [];
  const seen = new Set();
  (Array.isArray(values) ? values : []).forEach((value) => {
    const result = validateSaveFolderPath(value);
    const key = result.value.toLocaleLowerCase("ja-JP");
    if (!result.valid || seen.has(key)) return;
    seen.add(key);
    folders.push(result.value);
  });
  return folders;
}

// 端末へ保存された一覧と更新日時を読み込み、初回だけ従来一覧を設定します。
function readSaveFolderRecord() {
  try {
    const raw = localStorage.getItem(SAVE_FOLDERS_KEY);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return { folders: normalizeSaveFolderList(parsed), updatedAt: "" };
      }
      if (parsed && typeof parsed === "object" && Array.isArray(parsed.folders)) {
        return {
          folders: normalizeSaveFolderList(parsed.folders),
          updatedAt: String(parsed.updatedAt || "")
        };
      }
    }
  } catch (error) {
    console.warn("保存フォルダ一覧を読み込めませんでした。", error);
  }
  return { folders: [...DEFAULT_SAVE_FOLDERS], updatedAt: "" };
}

// フォルダ階層を画面上で読みやすい区切りへ変換します。
function displaySaveFolderPath(folder) {
  return normalizeSaveFolderPath(folder).split("/").join(" / ");
}

// 選択可能な線色を定義します。
const LINE_COLORS = {
  // 黒線の色です。
  black: "#111827",
  // 赤線の色です。
  red: "#dc2626",
  // 青線の色です。
  blue: "#2563eb"
};
// 選手が軌道に沿って動く線種を定義します。
const MOVEMENT_LINE_TYPES = new Set(["move", "dribbleFree", "dribbleStraight", "screenFree", "screenStraight", "dribble", "screen"]);
// ボールが選手へ追従するドリブル線種を定義します。
const DRIBBLE_LINE_TYPES = new Set(["dribbleFree", "dribbleStraight", "dribble"]);
// 終点にスクリーン記号を描く線種を定義します。
const SCREEN_LINE_TYPES = new Set(["screenFree", "screenStraight", "screen"]);
// 指の軌跡をそのまま点列として記録する線種を定義します。
const FREEHAND_LINE_TYPES = new Set(["move", "dribbleFree", "screenFree", "dribble", "free"]);

// 指定した線種が選手移動を伴うか返します。
function isMovementLineType(type) {
  // 対応する線種ならtrueを返します。
  return MOVEMENT_LINE_TYPES.has(type);
}

// 指定した線種がドリブルか返します。
function isDribbleLineType(type) {
  // 対応する線種ならtrueを返します。
  return DRIBBLE_LINE_TYPES.has(type);
}

// 指定した線種がスクリーンか返します。
function isScreenLineType(type) {
  // 対応する線種ならtrueを返します。
  return SCREEN_LINE_TYPES.has(type);
}

// 指定した線種が再生対象か返します。
function isAnimatedLineType(type) {
  // パスまたは選手移動を伴う線種ならtrueを返します。
  return type === "pass" || isMovementLineType(type);
}

// 指定した線種がボールの順番管理を必要とするか返します。
function isBallSequenceLineType(type) {
  // パスまたはドリブルならtrueを返します。
  return type === "pass" || isDribbleLineType(type);
}

// 再生順として利用できる正の整数へ補正します。
function normalizePlayOrder(value, fallback = 1) {
  // 数値へ変換します。
  const parsed = Number(value);
  // 1以上の整数ならその値を返します。
  if (Number.isInteger(parsed) && parsed >= 1) {
    // 有効な再生順を返します。
    return parsed;
  }
  // 無効な場合は指定された初期値を返します。
  return fallback;
}

// STEP内の動作線へ初期再生順を設定します。
function assignDefaultPlayOrders(step, onlyMissing = false) {
  // STEPや線配列がない場合は処理しません。
  if (!step || !Array.isArray(step.lines)) {
    // 処理を終了します。
    return;
  }
  // 次のボール動作に使う順番を初期化します。
  const nextBallOrder = {};
  // 選手ごとの直前動作順を保持します。
  const lastPlayerOrder = {};
  // 描画順に戦術線を確認します。
  step.lines.forEach((line) => {
    // 再生対象外の線は処理しません。
    if (!isAnimatedLineType(line.type)) {
      // 次の線へ進みます。
      return;
    }
    // 対象選手の次に使える順番を計算します。
    const nextPlayerOrder = line.playerId ? (lastPlayerOrder[line.playerId] ?? 0) + 1 : 1;
    // 複数ボールはIDごとに独立した動作順を持ちます。旧データは主ボールへ結び付けます。
    const ballId = getLineBallId(step, line);
    const nextOrderForBall = nextBallOrder[ballId] ?? 1;
    // 線種に応じた初期順番を保持します。
    let suggestedOrder = 1;
    // パスの場合はボール動作の次順を使います。
    if (line.type === "pass") {
      // ボール動作の次順を設定します。
      suggestedOrder = nextOrderForBall;
    } else if (isDribbleLineType(line.type)) {
      // ドリブルはボール順と同じ選手の直前動作順の両方を守ります。
      suggestedOrder = Math.max(nextOrderForBall, nextPlayerOrder);
    } else {
      // 移動とスクリーンは別選手なら同時の1、同じ選手なら次順にします。
      suggestedOrder = Math.max(1, nextPlayerOrder);
    }
    // 既存順番を保持する条件を判定します。
    const keepExisting = onlyMissing && Number.isInteger(Number(line.playOrder)) && Number(line.playOrder) >= 1;
    // 再生順を既存値または初期値で確定します。
    line.playOrder = keepExisting ? Number(line.playOrder) : suggestedOrder;
    // ボール動作の場合は次のボール順を更新します。
    if (isBallSequenceLineType(line.type)) {
      // 現在順より後になるよう更新します。
      nextBallOrder[ballId] = Math.max(nextOrderForBall, line.playOrder + 1);
    }
    // 選手動作の場合は選手ごとの直前順を更新します。
    if (line.playerId && isMovementLineType(line.type)) {
      // 現在の最大順を保存します。
      lastPlayerOrder[line.playerId] = Math.max(lastPlayerOrder[line.playerId] ?? 0, line.playOrder);
    }
  });
}

// STEP内の再生対象を順番ごとのグループへ分けます。
function getOrderedActionGroups(step) {
  // 再生対象線を描画順付きで抽出します。
  const actions = (step?.lines ?? []).map((line, index) => ({ line, index })).filter(({ line }) => line.type === "pass" || (line.playerId && isMovementLineType(line.type)));
  // 順番ごとのMapを作ります。
  const grouped = new Map();
  // 各動作を対応する順番へ追加します。
  actions.forEach((action) => {
    // 再生順を正の整数へ補正します。
    const order = normalizePlayOrder(action.line.playOrder, 1);
    // 対象順の配列がなければ作ります。
    if (!grouped.has(order)) {
      // 空配列を登録します。
      grouped.set(order, []);
    }
    // 描画順情報付きで追加します。
    grouped.get(order).push(action);
  });
  // 再生順の昇順へ並べて返します。
  return [...grouped.entries()].sort((left, right) => left[0] - right[0]).map(([order, items]) => ({ order, items: items.sort((left, right) => left.index - right.index) }));
}

// Canvas要素を取得します。
const canvas = document.getElementById("tacticsCanvas");
// Canvasの描画コンテキストを取得します。
const context = canvas.getContext("2d");
// Canvasの外枠を取得します。
const canvasShell = document.getElementById("canvasShell");
// 作戦名入力欄を取得します。
const playNameInput = document.getElementById("playName");
// STEPメモ入力欄を取得します。
const stepNoteInput = document.getElementById("stepNote");
// 画像・動画のファイル選択欄を取得します。
const imageImportInput = document.getElementById("imageImportInput");
const videoImportInput = document.getElementById("videoImportInput");
// STEP一覧を取得します。
const stepList = document.getElementById("stepList");
// ツール状態表示を取得します。
const toolStatus = document.getElementById("toolStatus");
// 操作ヒントを取得します。
const canvasHint = document.getElementById("canvasHint");
// 一時メッセージ要素を取得します。
const toast = document.getElementById("toast");
// 保存済み作戦ダイアログを取得します。
const libraryDialog = document.getElementById("libraryDialog");
// 保存済み作戦一覧を取得します。
const libraryList = document.getElementById("libraryList");
const playFolderInput = document.getElementById("playFolder");
const manageSaveFoldersButton = document.getElementById("manageSaveFoldersButton");
const saveFolderManagerDialog = document.getElementById("saveFolderManagerDialog");
const saveFolderManagerList = document.getElementById("saveFolderManagerList");
const saveFolderManagerStatus = document.getElementById("saveFolderManagerStatus");
const newSaveFolderInput = document.getElementById("newSaveFolderInput");
const addSaveFolderButton = document.getElementById("addSaveFolderButton");
const restoreDefaultSaveFoldersButton = document.getElementById("restoreDefaultSaveFoldersButton");
const playTagsInput = document.getElementById("playTags");
const playFavoriteInput = document.getElementById("playFavorite");
const playFavoriteLabel = document.querySelector(".play-favorite-toggle");
const mobileLayoutButton = document.getElementById("mobileLayoutButton");
const librarySearchInput = document.getElementById("librarySearch");
const libraryFolderFilter = document.getElementById("libraryFolderFilter");
const libraryFavoriteOnly = document.getElementById("libraryFavoriteOnly");
const refreshLibraryButton = document.getElementById("refreshLibraryButton");
const folderModeMessage = document.getElementById("folderModeMessage");
const oneDriveDialog = document.getElementById("oneDriveDialog");
const settingsDialog = document.getElementById("settingsDialog");
const settingsButton = document.getElementById("settingsButton");
const rotateCourtButton = document.getElementById("rotateCourtButton");
const focusRotateCourtButton = document.getElementById("focusRotateCourtButton");
const oneDriveConnectionCard = document.getElementById("oneDriveConnectionCard");
const oneDriveConnectionTitle = document.getElementById("oneDriveConnectionTitle");
const oneDriveConnectionDetail = document.getElementById("oneDriveConnectionDetail");
const oneDriveClientIdInput = document.getElementById("oneDriveClientId");
const oneDriveRedirectUriInput = document.getElementById("oneDriveRedirectUri");
const oneDriveClientIdEditor = document.getElementById("oneDriveClientIdEditor");
const changeOneDriveClientIdButton = document.getElementById("changeOneDriveClientIdButton");
const resetOneDriveClientIdButton = document.getElementById("resetOneDriveClientIdButton");
const bulkBackupButton = document.getElementById("bulkBackupButton");
const bulkRestoreButton = document.getElementById("bulkRestoreButton");
const bulkRestoreInput = document.getElementById("bulkRestoreInput");
const restoreConflictMode = document.getElementById("restoreConflictMode");
const bulkTransferStatus = document.getElementById("bulkTransferStatus");
const termsDialog = document.getElementById("termsDialog");
const closeTermsButton = document.getElementById("closeTermsButton");
const termsAcceptCheckbox = document.getElementById("termsAcceptCheckbox");
const instagramFollowedCheckbox = document.getElementById("instagramFollowedCheckbox");
const acceptTermsButton = document.getElementById("acceptTermsButton");
const termsAgreementStatus = document.getElementById("termsAgreementStatus");
const guideDialog = document.getElementById("guideDialog");
const guideProgress = document.getElementById("guideProgress");
const guideIcon = document.getElementById("guideIcon");
const guideTitle = document.getElementById("guideTitle");
const guideBody = document.getElementById("guideBody");
const guidePreviousButton = document.getElementById("guidePreviousButton");
const guideNextButton = document.getElementById("guideNextButton");
const guideFinishButton = document.getElementById("guideFinishButton");
let termsRequired = false;
let guidePageIndex = 0;
let bulkTransferInProgress = false;
let lastLibraryItems = [];
let libraryCacheHydrated = false;
let libraryCacheKnown = false;
let libraryCacheFetchedAt = 0;
let libraryPreloadPromise = null;
let libraryCacheAccountKey = "";
const initialSaveFolderRecord = readSaveFolderRecord();
let saveFolders = initialSaveFolderRecord.folders;
let saveFoldersUpdatedAt = initialSaveFolderRecord.updatedAt;
let folderSettingsSyncPromise = null;
let autosaveStateRestored = false;
// JSON読込用のファイル選択欄を取得します。
const importJsonInput = document.getElementById("importJsonInput");
// 連続再生を動画へ保存するボタンを取得します。
const exportVideoButton = document.getElementById("exportVideoButton");
// 移動線表示切替を取得します。
const showMovementLinesToggle = document.getElementById("showMovementLinesToggle");
// 最大表示用の操作領域を取得します。
const focusControls = document.getElementById("focusControls");
// 最大表示用の再生ボタンを取得します。
const focusPlayButton = document.getElementById("focusPlayButton");
// 最大表示用のSTEP一覧を取得します。
const focusStepList = document.getElementById("focusStepList");
const focusStepDock = document.getElementById("focusStepDock");
// 最大表示中のSTEP一覧表示切替を取得します。
const focusStepsVisibilityButton = document.getElementById("focusStepsVisibilityButton");
// 最大表示中の編集パネルを取得します。
const focusEditorPanel = document.getElementById("focusEditorPanel");
// 最大表示中の編集パネル開閉ボタンを取得します。
const focusEditorToggleButton = document.getElementById("focusEditorToggleButton");
// 最大表示中の再生設定パネルと開閉ボタンを取得します。
const focusPlaybackSettingsPanel = document.getElementById("focusPlaybackSettingsPanel");
const focusPlaybackSettingsButton = document.getElementById("focusPlaybackSettingsButton");
const focusMovementSpeedRange = document.getElementById("focusMovementSpeedRange");
const focusMovementSpeedValue = document.getElementById("focusMovementSpeedValue");
const focusPlaybackSpeedRange = document.getElementById("focusPlaybackSpeedRange");
const focusPlaybackSpeedValue = document.getElementById("focusPlaybackSpeedValue");
const focusShowMovementLinesToggle = document.getElementById("focusShowMovementLinesToggle");
const focusActionOrderList = document.getElementById("focusActionOrderList");
const focusResetActionOrderButton = document.getElementById("focusResetActionOrderButton");
// 最大表示中の元に戻すボタンを取得します。
const focusUndoButton = document.getElementById("focusUndoButton");
// 最大表示中のやり直しボタンを取得します。
const focusRedoButton = document.getElementById("focusRedoButton");
// オフェンス番号ボタンの配置先を取得します。
const offenseNumberGrid = document.getElementById("offenseNumberGrid");
// ディフェンス番号ボタンの配置先を取得します。
const defenseNumberGrid = document.getElementById("defenseNumberGrid");
const focusOffenseNumberGrid = document.getElementById("focusOffenseNumberGrid");
const focusDefenseNumberGrid = document.getElementById("focusDefenseNumberGrid");
// 選手人数の表示欄を取得します。
const offensePlayerCount = document.getElementById("offensePlayerCount");
const defensePlayerCount = document.getElementById("defensePlayerCount");
const ballCount = document.getElementById("ballCount");
const focusOffensePlayerCount = document.getElementById("focusOffensePlayerCount");
const focusDefensePlayerCount = document.getElementById("focusDefensePlayerCount");
const focusBallCount = document.getElementById("focusBallCount");
// 全番号の開閉要素を取得します。
const playerNumberDetails = document.getElementById("playerNumberDetails");
const playerNumberDetailsToggle = document.getElementById("playerNumberDetailsToggle");
const focusPlayerNumberDetailsToggle = document.getElementById("focusPlayerNumberDetailsToggle");
const focusPlayerNumberDetails = document.getElementById("focusPlayerNumberDetails");
// 現在STEPの動作順一覧を取得します。
const actionOrderList = document.getElementById("actionOrderList");
// 動作順を初期値へ戻すボタンを取得します。
const resetActionOrderButton = document.getElementById("resetActionOrderButton");
// 移動速度スライダーを取得します。
const movementSpeedRange = document.getElementById("movementSpeedRange");
// 移動速度の表示欄を取得します。
const movementSpeedValue = document.getElementById("movementSpeedValue");
// 連続再生速度スライダーを取得します。
const playbackSpeedRange = document.getElementById("playbackSpeedRange");
// 連続再生速度の表示欄を取得します。
const playbackSpeedValue = document.getElementById("playbackSpeedValue");
// 赤コーン数の表示欄を取得します。
const redConeCount = document.getElementById("redConeCount");
// 青コーン数の表示欄を取得します。
const blueConeCount = document.getElementById("blueConeCount");
// 通常表示の一つ前ボタンを取得します。
const previousFrameButton = document.getElementById("previousFrameButton");
// 通常表示の次へボタンを取得します。
const nextFrameButton = document.getElementById("nextFrameButton");
// 最大表示の一つ前ボタンを取得します。
const focusPreviousFrameButton = document.getElementById("focusPreviousFrameButton");
// 最大表示の次へボタンを取得します。
const focusNextFrameButton = document.getElementById("focusNextFrameButton");
let mobileLayoutEnabled = false;

// お気に入り星アイコンのヒントを現在状態へ合わせます。
function syncFavoriteHint() {
  if (!playFavoriteInput || !playFavoriteLabel) return;
  const hint = playFavoriteInput.checked ? "お気に入りから外す" : "お気に入りに追加";
  playFavoriteInput.setAttribute("aria-label", hint);
  playFavoriteLabel.title = hint;
}

// 新しい作戦へ使う現在の先頭保存フォルダを返します。
function getPreferredSaveFolder() {
  return saveFolders[0] || "";
}

// フォルダ管理画面へ同期状況や入力エラーを表示します。
function setSaveFolderManagerStatus(message, isError = false) {
  if (!saveFolderManagerStatus) return;
  saveFolderManagerStatus.textContent = String(message || "");
  saveFolderManagerStatus.classList.toggle("error-text", Boolean(isError));
}

// 保存フォルダ一覧を端末へ書き込みます。
function writeSaveFolderRecord() {
  try {
    localStorage.setItem(SAVE_FOLDERS_KEY, JSON.stringify({
      version: 1,
      updatedAt: saveFoldersUpdatedAt,
      folders: saveFolders
    }));
  } catch (error) {
    console.warn("保存フォルダ一覧を端末へ保存できませんでした。", error);
  }
}

// 現在の保存先または読込作戦の保存先を含めて選択欄を描画します。
function renderSaveFolderOptions(preferredFolder = state?.libraryMeta?.folder || "") {
  if (!playFolderInput) return;
  const selectedFolder = normalizeSaveFolderPath(preferredFolder);
  playFolderInput.innerHTML = "";
  saveFolders.forEach((folder) => {
    const option = document.createElement("option");
    option.value = folder;
    option.textContent = displaySaveFolderPath(folder);
    playFolderInput.appendChild(option);
  });
  // 一覧から削除済みでも、読込中の既存作戦は元の保存先へ上書きできるよう一時表示します。
  if (selectedFolder && !saveFolders.some((folder) => folder.toLocaleLowerCase("ja-JP") === selectedFolder.toLocaleLowerCase("ja-JP"))) {
    const legacyOption = document.createElement("option");
    legacyOption.value = selectedFolder;
    legacyOption.textContent = `${displaySaveFolderPath(selectedFolder)}（既存作戦）`;
    playFolderInput.appendChild(legacyOption);
  }
  if (playFolderInput.options.length === 0) {
    const emptyOption = document.createElement("option");
    emptyOption.value = "";
    emptyOption.textContent = "フォルダを追加してください";
    emptyOption.disabled = true;
    emptyOption.selected = true;
    playFolderInput.appendChild(emptyOption);
  } else {
    playFolderInput.value = selectedFolder || saveFolders[0] || "";
  }
}

// 保存フォルダ一覧の編集行を描画します。
function renderSaveFolderManager() {
  if (!saveFolderManagerList) return;
  saveFolderManagerList.innerHTML = "";
  if (saveFolders.length === 0) {
    const empty = document.createElement("div");
    empty.className = "save-folder-manager-empty";
    empty.textContent = "保存フォルダがありません。上の入力欄から追加してください。";
    saveFolderManagerList.appendChild(empty);
    return;
  }
  saveFolders.forEach((folder) => {
    const row = document.createElement("div");
    row.className = "save-folder-row";
    const input = document.createElement("input");
    input.className = "meta-input";
    input.type = "text";
    input.maxLength = 120;
    input.value = folder;
    input.setAttribute("aria-label", `${displaySaveFolderPath(folder)}の名前`);
    const renameButton = document.createElement("button");
    renameButton.type = "button";
    renameButton.className = "icon-button";
    renameButton.textContent = "✓";
    renameButton.setAttribute("aria-label", `${displaySaveFolderPath(folder)}の名前を保存`);
    renameButton.title = "名前変更を保存";
    renameButton.addEventListener("click", () => renameSaveFolder(folder, input.value));
    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter") renameSaveFolder(folder, input.value);
    });
    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "icon-button danger";
    deleteButton.textContent = "🗑";
    deleteButton.setAttribute("aria-label", `${displaySaveFolderPath(folder)}を一覧から削除`);
    deleteButton.title = "一覧から削除";
    deleteButton.addEventListener("click", () => deleteSaveFolder(folder));
    row.appendChild(input);
    row.appendChild(renameButton);
    row.appendChild(deleteButton);
    saveFolderManagerList.appendChild(row);
  });
}

// 保存フォルダ一覧を端末へ保存し、接続中ならOneDriveへも同期します。
async function applySaveFoldersForUpdateGuard(nextFolders, options = {}) {
  saveFolders = normalizeSaveFolderList(nextFolders);
  saveFoldersUpdatedAt = String(options.updatedAt || new Date().toISOString());
  writeSaveFolderRecord();
  renderSaveFolderOptions(state?.libraryMeta?.folder || "");
  renderSaveFolderManager();
  syncLibraryFolderFilter(lastLibraryItems);
  if (options.syncOneDrive !== false && window.OneDriveStorage?.isConnected() && window.OneDriveStorage?.saveFolderSettings) {
    try {
      setSaveFolderManagerStatus("OneDriveへ同期しています…");
      const saved = await window.OneDriveStorage.saveFolderSettings(saveFolders);
      // OneDrive側が記録した更新日時へ揃え、次回起動時の不要な競合判定を避けます。
      saveFoldersUpdatedAt = String(saved?.updatedAt || saveFoldersUpdatedAt);
      writeSaveFolderRecord();
      setSaveFolderManagerStatus("この一覧はOneDrive経由で他の端末にも同期されます。");
      return true;
    } catch (error) {
      console.warn("保存フォルダ一覧をOneDriveへ同期できませんでした。", error);
      setSaveFolderManagerStatus("端末には保存しましたが、OneDriveへ同期できませんでした。", true);
    }
  } else if (options.status !== false) {
    setSaveFolderManagerStatus("この端末へ保存しました。OneDrive接続後に他の端末へ同期されます。");
  }
}

// OneDriveと端末の更新日時を比較し、新しい保存フォルダ一覧へ揃えます。
async function syncSaveFoldersFromOneDrive() {
  if (!window.OneDriveStorage?.isConnected() || !window.OneDriveStorage?.loadFolderSettings || !window.OneDriveStorage?.saveFolderSettings) return;
  if (folderSettingsSyncPromise) return folderSettingsSyncPromise;
  folderSettingsSyncPromise = (async () => {
    try {
      const remote = await window.OneDriveStorage.loadFolderSettings();
      if (!remote) {
        const saved = await window.OneDriveStorage.saveFolderSettings(saveFolders);
        saveFoldersUpdatedAt = String(saved?.updatedAt || saveFoldersUpdatedAt || new Date().toISOString());
        writeSaveFolderRecord();
      } else {
        const remoteUpdatedAt = String(remote.updatedAt || "");
        if (!saveFoldersUpdatedAt || remoteUpdatedAt > saveFoldersUpdatedAt) {
          const remoteFolders = normalizeSaveFolderList(remote.folders);
          const currentFolder = normalizeSaveFolderPath(state.libraryMeta?.folder);
          if (!autosaveStateRestored && !remoteFolders.some((folder) => folder.toLocaleLowerCase("ja-JP") === currentFolder.toLocaleLowerCase("ja-JP"))) {
            state.libraryMeta = { ...(state.libraryMeta || {}), folder: remoteFolders[0] || "" };
          }
          await applySaveFolders(remote.folders, { updatedAt: remoteUpdatedAt, syncOneDrive: false, status: false });
        } else if (saveFoldersUpdatedAt > remoteUpdatedAt) {
          const saved = await window.OneDriveStorage.saveFolderSettings(saveFolders);
          saveFoldersUpdatedAt = String(saved?.updatedAt || saveFoldersUpdatedAt);
          writeSaveFolderRecord();
        } else if (JSON.stringify(normalizeSaveFolderList(remote.folders)) !== JSON.stringify(saveFolders)) {
          await applySaveFolders(remote.folders, { updatedAt: remoteUpdatedAt, syncOneDrive: false, status: false });
        }
      }
      setSaveFolderManagerStatus("この一覧はOneDrive経由で他の端末にも同期されます。");
    } catch (error) {
      console.warn("OneDriveの保存フォルダ一覧を同期できませんでした。", error);
      setSaveFolderManagerStatus("OneDriveとの同期に失敗しました。端末内の一覧を使用します。", true);
      return false;
    } finally {
      folderSettingsSyncPromise = null;
    }
  })();
  return folderSettingsSyncPromise;
}

// 入力された保存フォルダを一覧へ追加します。
async function addSaveFolder() {
  const result = validateSaveFolderPath(newSaveFolderInput?.value);
  if (!result.valid) {
    setSaveFolderManagerStatus(result.message, true);
    newSaveFolderInput?.focus();
    return;
  }
  if (saveFolders.some((folder) => folder.toLocaleLowerCase("ja-JP") === result.value.toLocaleLowerCase("ja-JP"))) {
    setSaveFolderManagerStatus("同じ保存フォルダが既にあります。", true);
    return;
  }
  state.libraryMeta = { ...(state.libraryMeta || {}), folder: result.value };
  await applySaveFolders([...saveFolders, result.value]);
  renderSaveFolderOptions(result.value);
  if (newSaveFolderInput) newSaveFolderInput.value = "";
  autosave();
  showToast(`保存フォルダ「${displaySaveFolderPath(result.value)}」を追加しました`);
}

// 指定した保存フォルダ名を一覧上で変更します。
async function renameSaveFolder(previousFolder, nextValue) {
  const result = validateSaveFolderPath(nextValue);
  if (!result.valid) {
    setSaveFolderManagerStatus(result.message, true);
    return;
  }
  const previousKey = previousFolder.toLocaleLowerCase("ja-JP");
  const nextKey = result.value.toLocaleLowerCase("ja-JP");
  if (saveFolders.some((folder) => folder.toLocaleLowerCase("ja-JP") === nextKey && folder.toLocaleLowerCase("ja-JP") !== previousKey)) {
    setSaveFolderManagerStatus("変更後と同じ保存フォルダが既にあります。", true);
    return;
  }
  const nextFolders = saveFolders.map((folder) => folder.toLocaleLowerCase("ja-JP") === previousKey ? result.value : folder);
  if (normalizeSaveFolderPath(state.libraryMeta?.folder).toLocaleLowerCase("ja-JP") === previousKey) {
    state.libraryMeta = { ...(state.libraryMeta || {}), folder: result.value };
  }
  await applySaveFolders(nextFolders);
  autosave();
  showToast(`保存フォルダ名を「${displaySaveFolderPath(result.value)}」へ変更しました`);
}

// 保存フォルダを一覧から外します。OneDrive上の既存データは削除しません。
async function deleteSaveFolder(folder) {
  if (!window.confirm(`「${displaySaveFolderPath(folder)}」を保存先一覧から削除しますか？\n\nOneDrive上の既存作戦や動画は削除されません。`)) return;
  const folderKey = folder.toLocaleLowerCase("ja-JP");
  const nextFolders = saveFolders.filter((item) => item.toLocaleLowerCase("ja-JP") !== folderKey);
  if (normalizeSaveFolderPath(state.libraryMeta?.folder).toLocaleLowerCase("ja-JP") === folderKey) {
    state.libraryMeta = { ...(state.libraryMeta || {}), folder: nextFolders[0] || "" };
  }
  await applySaveFolders(nextFolders);
  autosave();
  showToast(`保存フォルダ「${displaySaveFolderPath(folder)}」を一覧から削除しました`);
}

// 初回フォルダのうち削除済みのものだけを一覧へ追加します。
async function restoreDefaultSaveFolders() {
  const merged = normalizeSaveFolderList([...saveFolders, ...DEFAULT_SAVE_FOLDERS]);
  if (merged.length === saveFolders.length) {
    setSaveFolderManagerStatus("初期フォルダはすべて一覧にあります。");
    return;
  }
  if (!state.libraryMeta?.folder) {
    state.libraryMeta = { ...(state.libraryMeta || {}), folder: merged[0] || "" };
  }
  await applySaveFolders(merged);
  autosave();
  showToast("削除済みの初期フォルダを一覧へ追加しました");
}

// 保存フォルダ管理画面を開き、OneDriveの最新一覧を取得します。
async function openSaveFolderManager() {
  renderSaveFolderManager();
  if (!saveFolderManagerDialog.open) saveFolderManagerDialog.showModal();
  if (window.OneDriveStorage?.isConnected()) {
    await syncSaveFoldersFromOneDrive();
  } else {
    setSaveFolderManagerStatus("この端末へ保存します。OneDrive接続後に他の端末へ同期されます。");
  }
}

// 端末幅・タッチ操作と保存済み設定から初回レイアウトを決めます。
function getInitialMobileLayout() {
  try {
    const stored = localStorage.getItem(MOBILE_LAYOUT_KEY);
    if (stored === "true" || stored === "false") return stored === "true";
  } catch {
    // 保存領域を利用できない場合は端末判定を使います。
  }
  return window.matchMedia("(max-width: 820px), (pointer: coarse)").matches;
}

// iPad・iPhone向けのタッチ操作レイアウトを切り替えます。
function setMobileLayout(enabled, persist = true) {
  mobileLayoutEnabled = Boolean(enabled);
  document.body.classList.toggle("mobile-layout", mobileLayoutEnabled);
  mobileLayoutButton?.classList.toggle("active", mobileLayoutEnabled);
  mobileLayoutButton?.setAttribute("aria-pressed", String(mobileLayoutEnabled));
  const hint = mobileLayoutEnabled ? "デスクトップ表示に戻す" : "モバイル表示に切り替え";
  if (mobileLayoutButton) {
    mobileLayoutButton.setAttribute("aria-label", hint);
    mobileLayoutButton.title = hint;
  }
  if (persist) {
    try {
      localStorage.setItem(MOBILE_LAYOUT_KEY, String(mobileLayoutEnabled));
    } catch {
      // 保存できなくても現在の表示切替は維持します。
    }
  }
  window.setTimeout(resizeCanvas, 40);
}

// ツール名の表示文言を定義します。
const TOOL_LABELS = {
  select: "選択・移動",
  move: "選手の移動線",
  pass: "パス線",
  dribbleFree: "ドリブル・フリーハンド",
  dribbleStraight: "ドリブル・直線",
  screenFree: "スクリーン・フリーハンド",
  screenStraight: "スクリーン・直線",
  free: "自由線",
  text: "テキスト配置",
  erase: "線・素材を削除"
};

// アプリ全体の状態を定義します。
let layoutDraft = null;
let state = createInitialState();
// 元に戻す履歴を保持します。
let undoStack = [];
// やり直す履歴を保持します。
let redoStack = [];
// 現在のドラッグ操作を保持します。
let dragSession = null;
// 現在の描画操作を保持します。
let drawSession = null;
// STEP再生中かどうかを保持します。
let playbackTimer = null;
// 選手移動アニメーションのフレームIDを保持します。
let playbackFrame = null;
// 再生中だけ使う選手とボールの表示位置を保持します。
let playbackVisual = null;
// 再生処理を識別して安全に中断する番号を保持します。
let playbackRunId = 0;
// 一時停止は表示位置を保持し、既存の再生処理の時計だけを止めます。
let playbackPausedAt = null;
let playbackPausedDuration = 0;
const playbackCancellations = new Set();
// 動画録画中のMediaRecorderを保持します。
let activeVideoRecorder = null;
// Toastを消すタイマーを保持します。
let toastTimer = null;
// 自動保存容量の警告を繰り返さないよう保持します。
let autosaveWarningShown = false;
// Canvasの表示変換情報を保持します。
let viewport = { scale: 1, offsetX: 0, offsetY: 0, cssWidth: 1, cssHeight: 1 };
// コートだけを最大表示しているかを保持します。
let isFocusMode = false;
// コーチングの表示設定は作戦JSONやUndo履歴へ含めません。
let isCoachingMode = false;
let coachingReturnView = null;
let shortcutCompositionActive = false;
// 最大表示中の編集パネルを開いているか保持します。
let isFocusEditorOpen = false;
// 最大表示中の再生設定パネルを開いているか保持します。
let isFocusPlaybackSettingsOpen = false;
// Canvas上で選択中のテキスト・画像・動画を保持します。
let selectedCanvasItem = null;
// 読み込み済み画像・動画要素を再利用します。
const mediaElementCache = new Map();
// 再生中の取込動画を描画するフレームIDを保持します。
let mediaRenderFrame = null;
// 全番号選択欄を開いているか保持します。
let playerNumberDetailsVisible = false;
// コマ送り再生の現在位置を保持します。
let framePlayback = null;

// 読込中・再生中の素材要素と一時URLを安全に破棄します。
function clearMediaElementCache() {
  mediaElementCache.forEach((entry) => {
    if (entry.element?.tagName === "VIDEO") {
      entry.element.pause();
    }
    if (entry.url) {
      URL.revokeObjectURL(entry.url);
    }
  });
  mediaElementCache.clear();
  if (mediaRenderFrame) {
    window.cancelAnimationFrame(mediaRenderFrame);
    mediaRenderFrame = null;
  }
}

// 一意なIDを作ります。
function makeId(prefix) {
  // 現在時刻と乱数を組み合わせて返します。
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

// 取込動画を保存する端末内データベースを開きます。
function openMediaDatabase() {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) {
      reject(new Error("この端末は動画の端末内保存に対応していません"));
      return;
    }
    const request = window.indexedDB.open(MEDIA_DATABASE_NAME, 1);
    request.addEventListener("upgradeneeded", () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(MEDIA_STORE_NAME)) {
        database.createObjectStore(MEDIA_STORE_NAME);
      }
    });
    request.addEventListener("success", () => resolve(request.result), { once: true });
    request.addEventListener("error", () => reject(request.error ?? new Error("素材保存領域を開けませんでした")), { once: true });
  });
}

// 動画Blobを端末内データベースへ保存します。
async function saveMediaBlob(assetId, blob) {
  const database = await openMediaDatabase();
  try {
    await new Promise((resolve, reject) => {
      const transaction = database.transaction(MEDIA_STORE_NAME, "readwrite");
      transaction.objectStore(MEDIA_STORE_NAME).put(blob, assetId);
      transaction.addEventListener("complete", resolve, { once: true });
      transaction.addEventListener("error", () => reject(transaction.error ?? new Error("動画を保存できませんでした")), { once: true });
    });
  } finally {
    database.close();
  }
}

// 端末内データベースから動画Blobを読み込みます。
async function loadMediaBlob(assetId) {
  const database = await openMediaDatabase();
  try {
    return await new Promise((resolve, reject) => {
      const request = database.transaction(MEDIA_STORE_NAME, "readonly").objectStore(MEDIA_STORE_NAME).get(assetId);
      request.addEventListener("success", () => resolve(request.result ?? null), { once: true });
      request.addEventListener("error", () => reject(request.error ?? new Error("動画を読み込めませんでした")), { once: true });
    });
  } finally {
    database.close();
  }
}

// 保存先フォルダー名をOneDrive比較用に統一します。
function normalizeOneDriveFolder(folder) {
  return String(folder || "Shared").replace(/\\/g, "/").replace(/^\/+|\/+$/g, "") || "Shared";
}

// 動画に保存されたOneDrive参照のフォルダー名を返します。
function getRemoteMediaFolder(mediaItem) {
  const remote = mediaItem?.remote;
  if (remote?.folder) {
    return normalizeOneDriveFolder(remote.folder);
  }
  const parts = String(remote?.relativePath || "").replace(/\\/g, "/").replace(/^\/+|\/+$/g, "").split("/");
  parts.pop();
  return normalizeOneDriveFolder(parts.join("/"));
}

// 端末内キャッシュ、なければOneDriveから動画Blobを取得します。
async function resolveVideoBlob(mediaItem) {
  let blob = null;
  if (mediaItem?.assetId) {
    try {
      blob = await loadMediaBlob(mediaItem.assetId);
    } catch (error) {
      console.warn("端末内の動画キャッシュを読み込めませんでした。", error);
    }
  }
  const remoteItemId = mediaItem?.remote?.itemId;
  if (!blob && remoteItemId) {
    if (!window.OneDriveStorage?.isConnected()) {
      throw new Error("動画を表示するにはOneDriveへ接続してください");
    }
    blob = await window.OneDriveStorage.loadMedia(remoteItemId);
    if (blob && mediaItem.assetId) {
      try {
        await saveMediaBlob(mediaItem.assetId, blob);
      } catch (error) {
        // 端末キャッシュへ保存できなくても、今回取得した動画はそのまま表示します。
        console.warn("OneDrive動画を端末へキャッシュできませんでした。", error);
      }
    }
  }
  return blob;
}

// 現在作戦の動画をOneDriveへ同期し、各動画へリモート参照を記録します。
async function syncVideosToOneDrive(folder, playName) {
  const targetFolder = normalizeOneDriveFolder(folder);
  const allVideos = state.steps.flatMap((step) => (step.media || []).filter((mediaItem) => mediaItem.type === "video"));
  if (allVideos.length === 0) {
    return { uploaded: 0, total: 0 };
  }
  const groups = new Map();
  allVideos.forEach((mediaItem) => {
    const key = mediaItem.assetId || mediaItem.remote?.itemId || mediaItem.id;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(mediaItem);
  });
  let uploaded = 0;
  let index = 0;
  for (const group of groups.values()) {
    index += 1;
    const representative = group.find((mediaItem) => mediaItem.remote?.itemId) || group[0];
    const matchingRemote = group.find((mediaItem) => mediaItem.remote?.itemId && getRemoteMediaFolder(mediaItem) === targetFolder)?.remote;
    if (matchingRemote) {
      group.forEach((mediaItem) => {
        mediaItem.remote = { ...matchingRemote };
      });
      continue;
    }
    showToast(`動画をOneDriveへ保存中… ${index}/${groups.size}`);
    const blob = await resolveVideoBlob(representative);
    if (!blob) {
      throw new Error(`「${representative.name || "動画"}」の動画本体が見つかりません。元の端末で動画を再度取り込んでください。`);
    }
    const remote = await window.OneDriveStorage.saveMedia(targetFolder, playName, representative, blob);
    group.forEach((mediaItem) => {
      mediaItem.remote = { ...remote };
    });
    uploaded += 1;
  }
  return { uploaded, total: groups.size };
}

// Fileを一時URLで読み込み、画像または動画の縦横寸法を取得します。
function readMediaDimensions(file, type) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const element = type === "video" ? document.createElement("video") : new Image();
    const cleanup = () => URL.revokeObjectURL(url);
    const loadedEvent = type === "video" ? "loadedmetadata" : "load";
    element.addEventListener(loadedEvent, () => {
      const width = type === "video" ? element.videoWidth : element.naturalWidth;
      const height = type === "video" ? element.videoHeight : element.naturalHeight;
      cleanup();
      resolve({ width: width || 16, height: height || 9 });
    }, { once: true });
    element.addEventListener("error", () => {
      cleanup();
      reject(new Error(`${type === "video" ? "動画" : "画像"}を読み込めませんでした`));
    }, { once: true });
    if (type === "video") {
      element.preload = "metadata";
      element.muted = true;
      element.playsInline = true;
    }
    element.src = url;
  });
}

// 画像を自動保存しやすい解像度へ縮小してData URLにします。
async function prepareImageData(file) {
  const dimensions = await readMediaDimensions(file, "image");
  const maximumSide = 1400;
  const scale = Math.min(1, maximumSide / Math.max(dimensions.width, dimensions.height));
  const width = Math.max(1, Math.round(dimensions.width * scale));
  const height = Math.max(1, Math.round(dimensions.height * scale));
  const image = new Image();
  const sourceUrl = URL.createObjectURL(file);
  try {
    await new Promise((resolve, reject) => {
      image.addEventListener("load", resolve, { once: true });
      image.addEventListener("error", () => reject(new Error("画像を読み込めませんでした")), { once: true });
      image.src = sourceUrl;
    });
    const buffer = document.createElement("canvas");
    buffer.width = width;
    buffer.height = height;
    const bufferContext = buffer.getContext("2d");
    bufferContext.drawImage(image, 0, 0, width, height);
    const keepsTransparency = file.type === "image/png" || file.type === "image/webp";
    return {
      src: buffer.toDataURL(keepsTransparency ? file.type : "image/jpeg", keepsTransparency ? undefined : 0.86),
      width,
      height
    };
  } finally {
    URL.revokeObjectURL(sourceUrl);
  }
}

// 取込素材がコート内で見やすく収まる初期サイズを返します。
function getImportedMediaSize(width, height) {
  const court = getCourtSize();
  const maximumWidth = court.width * 0.42;
  const maximumHeight = court.height * 0.36;
  const scale = Math.min(1, maximumWidth / Math.max(1, width), maximumHeight / Math.max(1, height));
  return {
    width: Math.max(80, width * scale),
    height: Math.max(60, height * scale)
  };
}

// 選択された画像または動画を現在STEPへ追加します。
async function importMediaFileForUpdateGuard(event, type) {
  const input = event.currentTarget;
  const file = input.files?.[0];
  input.value = "";
  if (!file) {
    return;
  }
  try {
    if (type === "video" && file.size > 200 * 1024 * 1024) {
      throw new Error("動画は200MB以下にしてください");
    }
    const court = getCourtSize();
    let source = "";
    let assetId = "";
    let dimensions;
    if (type === "image") {
      const prepared = await prepareImageData(file);
      source = prepared.src;
      dimensions = prepared;
    } else {
      dimensions = await readMediaDimensions(file, "video");
      assetId = makeId("media-asset");
      await saveMediaBlob(assetId, file);
    }
    const display = getImportedMediaSize(dimensions.width, dimensions.height);
    const mediaItem = {
      id: makeId("media"),
      type,
      name: file.name,
      mimeType: file.type,
      src: source,
      assetId,
      remote: null,
      x: court.width / 2,
      y: court.height / 2,
      width: display.width,
      height: display.height,
      rotation: 0
    };
    commitMutation(() => {
      getActiveStep().media.push(mediaItem);
    });
    selectedCanvasItem = { type: "media", id: mediaItem.id };
    setTool("select");
    render();
    showToast(type === "video" ? "動画を追加しました。ダブルクリックで再生・停止できます" : "画像を追加しました");
  } catch (error) {
    console.error("素材を追加できませんでした。", error);
    window.alert(`素材を追加できませんでした。\n\n${error.message}`);
  }
}

// 初期状態を作ります。
function createInitialState() {
  // 最初のSTEPを作ります。
  const firstStep = createDefaultStep(1, HALF_COURT);
  // アプリ状態を返します。
  return {
    playName: "new play",
    libraryMeta: { folder: getPreferredSaveFolder(), tags: [], favorite: false },
    courtMode: "half",
    courtRotation: 0,
    activeTool: "select",
    activeLineColor: "black",
    activeTextFont: "gothic",
    activeTextOutline: true,
    playerSize: "medium",
    ballSize: "medium",
    movementSpeed: 1,
    playbackSpeed: 1,
    showMovementLines: true,
    focusShowSteps: false,
    activeStepId: firstStep.id,
    steps: [firstStep]
  };
}

// STEP内のボール配列を後方互換形式から補い、主ボールを従来のball項目へ同期します。
function normalizeStepBalls(step) {
  if (!step) {
    return [];
  }
  const source = Array.isArray(step.balls) && step.balls.length > 0
    ? step.balls
    : step.ball
      ? [step.ball]
      : [{ id: "ball", x: 0, y: 0 }];
  const usedIds = new Set();
  const balls = source.map((ball, index) => {
    const normalizedBall = ball && typeof ball === "object" ? ball : {};
    let id = String(normalizedBall.id || (index === 0 ? "ball" : makeId("ball")));
    if (usedIds.has(id)) {
      id = makeId("ball");
    }
    usedIds.add(id);
    normalizedBall.id = id;
    normalizedBall.label = String(normalizedBall.label || index + 1);
    normalizedBall.x = Number(normalizedBall.x) || 0;
    normalizedBall.y = Number(normalizedBall.y) || 0;
    return normalizedBall;
  });
  step.balls = balls;
  step.ball = balls[0];
  return balls;
}

// STEP内の全ボールを返します。旧JSONの単一ballもここで自動移行します。
function getStepBalls(step) {
  return normalizeStepBalls(step);
}

// 従来機能が参照する主ボールを返します。
function getPrimaryBall(step) {
  return getStepBalls(step)[0];
}

// 線に対応するボールIDを返し、旧線は主ボールへ結び付けます。
function getLineBallId(step, line) {
  const balls = getStepBalls(step);
  const requestedId = String(line?.ballId || "");
  return balls.some((ball) => ball.id === requestedId) ? requestedId : balls[0]?.id || "ball";
}

// 初期配置のSTEPを作ります。
function createDefaultStep(number, size) {
  // コート幅を短い変数へ格納します。
  const width = size.width;
  // コート高さを短い変数へ格納します。
  const height = size.height;
  const primaryBall = { id: "ball", label: "1", x: width * 0.54, y: height * 0.78 };
  // STEPデータを返します。
  return {
    id: makeId("step"),
    label: `STEP ${number}`,
    note: "",
    players: [
      { id: "o1", side: "offense", label: "1", x: width * 0.5, y: height * 0.78 },
      { id: "o2", side: "offense", label: "2", x: width * 0.24, y: height * 0.65 },
      { id: "o3", side: "offense", label: "3", x: width * 0.76, y: height * 0.65 },
      { id: "o4", side: "offense", label: "4", x: width * 0.35, y: height * 0.36 },
      { id: "o5", side: "offense", label: "5", x: width * 0.65, y: height * 0.36 }
    ],
    // ballは旧版互換、ballsは複数ボール対応の正式データです。
    ball: primaryBall,
    balls: [primaryBall],
    cones: [],
    lines: [],
    texts: [],
    media: []
  };
}

// 指定したコート種別の回転前サイズを返します。
function getBaseCourtSize(mode = state.courtMode) {
  // 全面の場合は全面サイズを返します。
  if (mode === "full") {
    return FULL_COURT;
  }
  // それ以外は半面サイズを返します。
  return HALF_COURT;
}

// 現在の回転方向を反映したコートサイズを返します。
function getCourtSize() {
  const baseSize = getBaseCourtSize();
  const rotation = normalizeCourtRotation(state.courtRotation);
  // 90度・270度では縦横を入れ替え、コート比率を崩さず縦向きにします。
  if (rotation === 90 || rotation === 270) {
    return { width: baseSize.height, height: baseSize.width };
  }
  return baseSize;
}

// コート本体にスローイン用外周を加えたCanvas論理サイズを返します。
function getCourtDisplaySize() {
  const size = getCourtSize();
  return {
    width: size.width + COURT_OUTER_MARGIN * 2,
    height: size.height + COURT_OUTER_MARGIN * 2
  };
}

// 現在選択中のSTEPを返します。
function getActiveStep() {
  // IDが一致するSTEPを探して返します。
  return state.steps.find((step) => step.id === state.activeStepId) ?? state.steps[0];
}

// 状態を履歴保存用に複製します。
function createSnapshot() {
  // JSON変換を使って深いコピーを作ります。
  return JSON.parse(JSON.stringify({
    // 保存データの構造バージョンを記録します。
    schemaVersion: SCHEMA_VERSION,
    // 作戦名を保存します。
    playName: state.playName,
    // ライブラリ管理情報を保存します。
    libraryMeta: state.libraryMeta ?? { folder: "Shared", tags: [], favorite: false },
    // コート種別を保存します。
    courtMode: state.courtMode,
    // コートの攻撃方向を保存します。
    courtRotation: normalizeCourtRotation(state.courtRotation),
    // 選択中の線色を保存します。
    activeLineColor: state.activeLineColor,
    // 新しく配置するテキストのフォントを保存します。
    activeTextFont: state.activeTextFont,
    // 新しく配置するテキストの縁取り設定を保存します。
    activeTextOutline: state.activeTextOutline,
    // 選手マーカーの表示サイズを保存します。
    playerSize: state.playerSize,
    // ボールの表示サイズを保存します。
    ballSize: state.ballSize,
    // 選手とボールの移動速度を保存します。
    movementSpeed: state.movementSpeed,
    // 連続再生のテンポを保存します。
    playbackSpeed: state.playbackSpeed,
    // 移動線の表示設定を保存します。
    showMovementLines: state.showMovementLines,
    // 選択中STEPを保存します。
    activeStepId: state.activeStepId,
    // 全STEPを保存します。
    steps: state.steps
  }));
}

// 旧版の保存データを現在のコート寸法へ変換します。
function migrateSnapshot(snapshot) {
  // 元データを壊さないように深いコピーを作ります。
  const migrated = JSON.parse(JSON.stringify(snapshot ?? {}));
  // 保存データの元バージョンを取得します。
  const sourceVersion = Number(migrated.schemaVersion ?? 1);
  // 保存時のコート種別を取得します。
  const mode = migrated.courtMode === "full" ? "full" : "half";
  // 現行版より古い場合だけ座標を変換します。
  if (sourceVersion < SCHEMA_VERSION) {
    // 保存バージョンに対応する半面寸法を選びます。
    const previousHalfSize = sourceVersion >= 8 ? HALF_COURT : sourceVersion >= 7 ? V8_HALF_COURT : sourceVersion >= 4 ? V6_HALF_COURT : sourceVersion >= 3 ? PREVIOUS_HALF_COURT : sourceVersion >= 2 ? V2_HALF_COURT : LEGACY_HALF_COURT;
    // v2以降の全面データは現在と同じ寸法を基準にします。
    const previousFullSize = sourceVersion >= 2 ? FULL_COURT : LEGACY_FULL_COURT;
    // 旧版の基準サイズをコート種別に応じて取得します。
    const oldSize = mode === "full" ? previousFullSize : previousHalfSize;
    // 現行版の基準サイズを取得します。
    const newSize = mode === "full" ? FULL_COURT : HALF_COURT;
    // X方向の変換倍率を計算します。
    const scaleX = newSize.width / oldSize.width;
    // Y方向の変換倍率を計算します。
    const scaleY = newSize.height / oldSize.height;
    // 全STEPを安全に走査します。
    (migrated.steps ?? []).forEach((step) => {
      // 全選手の座標を新しい寸法へ変換します。
      (step.players ?? []).forEach((player) => {
        // 選手のX座標を変換します。
        player.x *= scaleX;
        // 選手のY座標を変換します。
        player.y *= scaleY;
      });
      // 複数ボール形式は各ボール、旧形式は単一ボールの座標を変換します。
      const savedBalls = Array.isArray(step.balls) && step.balls.length > 0 ? step.balls : step.ball ? [step.ball] : [];
      savedBalls.forEach((ball) => {
        ball.x *= scaleX;
        ball.y *= scaleY;
      });
      // 全コーンの座標を新しい寸法へ変換します。
      (step.cones ?? []).forEach((cone) => {
        // コーンのX座標を変換します。
        cone.x *= scaleX;
        // コーンのY座標を変換します。
        cone.y *= scaleY;
      });
      // 全戦術線を新しい寸法へ変換します。
      (step.lines ?? []).forEach((line) => {
        // 開始点がある場合は座標を変換します。
        if (line.start) {
          // 開始点Xを変換します。
          line.start.x *= scaleX;
          // 開始点Yを変換します。
          line.start.y *= scaleY;
        }
        // 終了点がある場合は座標を変換します。
        if (line.end) {
          // 終了点Xを変換します。
          line.end.x *= scaleX;
          // 終了点Yを変換します。
          line.end.y *= scaleY;
        }
        // 曲線の各点がある場合はすべて変換します。
        (line.points ?? []).forEach((point) => {
          // 曲線点Xを変換します。
          point.x *= scaleX;
          // 曲線点Yを変換します。
          point.y *= scaleY;
        });
      });
      // コート上の全テキストを新しい寸法へ変換します。
      (step.texts ?? []).forEach((textItem) => {
        // テキストのX座標を変換します。
        textItem.x *= scaleX;
        // テキストのY座標を変換します。
        textItem.y *= scaleY;
        // 文字サイズを縦横倍率の小さい方へ合わせます。
        textItem.fontSize = Number(textItem.fontSize ?? TEXT_FONT_SIZE) * Math.min(scaleX, scaleY);
      });
    });
  }
  // 全STEPの不足項目を補います。
  (migrated.steps ?? []).forEach((step) => {
    // 旧版の単一ボールを複数ボール配列へ移し、主ボール互換項目も維持します。
    const balls = normalizeStepBalls(step);
    // コーン配列がなければ空配列を設定します。
    step.cones = Array.isArray(step.cones) ? step.cones : [];
    // 保存済みコーンの不足項目を補います。
    step.cones.forEach((cone) => {
      // コーン色を赤または青へ補正します。
      cone.color = cone.color === "blue" ? "blue" : "red";
    });
    // 線配列がなければ空配列を設定します。
    step.lines = Array.isArray(step.lines) ? step.lines : [];
    // テキスト配列がなければ空配列を設定します。
    step.texts = Array.isArray(step.texts) ? step.texts : [];
    // 保存済みテキストの不足項目を補います。
    step.texts.forEach((textItem) => {
      // テキスト内容を文字列へ補正します。
      textItem.text = String(textItem.text ?? "テキスト");
      // 有効な色名でなければ黒へ戻します。
      textItem.color = LINE_COLORS[textItem.color] ? textItem.color : "black";
      // 有効な文字サイズでなければ標準サイズを設定します。
      textItem.fontSize = Number.isFinite(Number(textItem.fontSize)) ? Number(textItem.fontSize) : TEXT_FONT_SIZE;
      // 旧版テキストには標準のゴシックを設定します。
      textItem.font = normalizeTextFont(textItem.font);
      // 旧版と未設定のテキストは従来どおり縁ありにします。
      textItem.outline = textItem.outline !== false;
      // 拡大率と回転角を補います。
      textItem.scale = Math.max(0.25, Math.min(5, Number(textItem.scale) || 1));
      textItem.rotation = Number(textItem.rotation) || 0;
    });
    // 画像・動画配列がなければ空配列を設定します。
    step.media = Array.isArray(step.media) ? step.media : [];
    // 保存済み素材の不足項目を補います。
    step.media.forEach((mediaItem) => {
      mediaItem.type = mediaItem.type === "video" ? "video" : "image";
      mediaItem.width = Math.max(40, Number(mediaItem.width) || 260);
      mediaItem.height = Math.max(40, Number(mediaItem.height) || 160);
      mediaItem.rotation = Number(mediaItem.rotation) || 0;
      if (mediaItem.remote?.itemId) {
        mediaItem.remote = {
          provider: "onedrive",
          itemId: String(mediaItem.remote.itemId),
          fileName: String(mediaItem.remote.fileName || mediaItem.name || "video"),
          relativePath: String(mediaItem.remote.relativePath || ""),
          folder: normalizeOneDriveFolder(mediaItem.remote.folder || getRemoteMediaFolder(mediaItem)),
          size: Math.max(0, Number(mediaItem.remote.size) || 0),
          mimeType: String(mediaItem.remote.mimeType || mediaItem.mimeType || "video/mp4")
        };
      } else {
        mediaItem.remote = null;
      }
    });
    // 旧版の線へ黒色を補います。
    step.lines.forEach((line) => {
      // 旧版のフリーハンドドリブルを新しい線種名へ移行します。
      if (line.type === "dribble") {
        // 曲線ドリブルとして扱います。
        line.type = "dribbleFree";
      }
      // 旧版の直線スクリーンを新しい線種名へ移行します。
      if (line.type === "screen") {
        // 直線スクリーンとして扱います。
        line.type = "screenStraight";
      }
      // 有効な色名でなければ黒へ戻します。
      line.color = LINE_COLORS[line.color] ? line.color : "black";
      // 旧版のパス・ドリブルは従来の主ボールへ結び付けます。
      if (isBallSequenceLineType(line.type)) {
        line.ballId = balls.some((ball) => ball.id === line.ballId) ? line.ballId : balls[0].id;
      }
    });
    // 旧版データや順番未設定の線へ初期再生順を補います。
    assignDefaultPlayOrders(step, true);
  });
  // 選択中の線色を補正します。
  migrated.activeLineColor = LINE_COLORS[migrated.activeLineColor] ? migrated.activeLineColor : "black";
  // 新しく配置するテキストのフォントを補正します。
  migrated.activeTextFont = normalizeTextFont(migrated.activeTextFont);
  // 新しく配置するテキストの縁取り設定を補います。
  migrated.activeTextOutline = migrated.activeTextOutline !== false;
  // 選手マーカーサイズを補正し、未設定データは標準の中へ設定します。
  migrated.playerSize = normalizePlayerSize(migrated.playerSize);
  // ボールサイズを補正し、未設定データは新しい標準の中へ設定します。
  migrated.ballSize = normalizeBallSize(migrated.ballSize);
  // 移動速度を補正します。
  migrated.movementSpeed = normalizeSpeed(migrated.movementSpeed);
  // 連続再生速度を補正します。
  migrated.playbackSpeed = normalizeSpeed(migrated.playbackSpeed);
  // 移動線表示設定を補います。
  migrated.showMovementLines = migrated.showMovementLines !== false;
  // 旧版データは従来どおり0度、対応データは4方向のいずれかへ補正します。
  migrated.courtRotation = normalizeCourtRotation(migrated.courtRotation);
  // ライブラリ管理情報を補います。
  migrated.libraryMeta = migrated.libraryMeta ?? { folder: "Shared", tags: [], favorite: false };
  migrated.libraryMeta.folder = String(migrated.libraryMeta.folder || "Shared");
  migrated.libraryMeta.tags = Array.isArray(migrated.libraryMeta.tags) ? migrated.libraryMeta.tags.map(String) : [];
  migrated.libraryMeta.favorite = Boolean(migrated.libraryMeta.favorite);
  // 現行バージョンへ更新します。
  migrated.schemaVersion = SCHEMA_VERSION;
  // 変換済みデータを返します。
  return migrated;
}

// 履歴スナップショットを状態へ適用します。
function applySnapshot(snapshot) {
  // 読込・履歴操作時は素材選択枠を解除します。
  selectedCanvasItem = null;
  // 前の作戦の動画要素と一時URLを破棄します。
  clearMediaElementCache();
  // 最大表示中のSTEP一覧の一時的な表示切替は履歴や保存データとは分離します。
  const focusStepsVisible = isFocusMode ? state.focusShowSteps : false;
  // 旧版データを含めて現行形式へ変換します。
  const migrated = migrateSnapshot(snapshot);
  // 作戦名を復元します。
  state.playName = migrated.playName ?? "new play";
  // ライブラリ管理情報を復元します。
  state.libraryMeta = migrated.libraryMeta ?? { folder: "Shared", tags: [], favorite: false };
  renderSaveFolderOptions(state.libraryMeta.folder || "Shared");
  if (playTagsInput) playTagsInput.value = (state.libraryMeta.tags || []).join(", ");
  if (playFavoriteInput) playFavoriteInput.checked = Boolean(state.libraryMeta.favorite);
  syncFavoriteHint();
  // コート種別を復元します。
  state.courtMode = migrated.courtMode ?? "half";
  // コートの攻撃方向を復元します。
  state.courtRotation = normalizeCourtRotation(migrated.courtRotation);
  // 選択中の線色を復元します。
  state.activeLineColor = migrated.activeLineColor ?? "black";
  // 新しく配置するテキストのフォントを復元します。
  state.activeTextFont = normalizeTextFont(migrated.activeTextFont);
  // 新しく配置するテキストの縁取り設定を復元します。
  state.activeTextOutline = migrated.activeTextOutline !== false;
  // 選手マーカーの表示サイズを復元します。
  state.playerSize = normalizePlayerSize(migrated.playerSize);
  // ボールの表示サイズを復元します。
  state.ballSize = normalizeBallSize(migrated.ballSize);
  // 移動速度を復元します。
  state.movementSpeed = normalizeSpeed(migrated.movementSpeed);
  // 連続再生速度を復元します。
  state.playbackSpeed = normalizeSpeed(migrated.playbackSpeed);
  // 移動線の表示設定を復元します。
  state.showMovementLines = migrated.showMovementLines !== false;
  // 最大表示のSTEP一覧は最大表示中だけ一時切替を維持します。
  state.focusShowSteps = focusStepsVisible;
  // STEPを復元します。
  state.steps = migrated.steps ?? [];
  // 各STEPに不足している配列を補います。
  state.steps.forEach((step) => {
    // コーン配列がなければ空配列を設定します。
    step.cones = Array.isArray(step.cones) ? step.cones : [];
    // 線配列がなければ空配列を設定します。
    step.lines = Array.isArray(step.lines) ? step.lines : [];
    // テキスト配列がなければ空配列を設定します。
    step.texts = Array.isArray(step.texts) ? step.texts : [];
    // 画像・動画配列がなければ空配列を設定します。
    step.media = Array.isArray(step.media) ? step.media : [];
  });
  // 選択中STEPを復元します。
  state.activeStepId = migrated.activeStepId ?? state.steps[0]?.id;
  // 作戦名入力欄を同期します。
  playNameInput.value = state.playName;
  // 画面全体を同期します。
  syncInterface();
}

// 変更前の状態を履歴へ積みます。
function pushUndo(snapshot = createSnapshot()) {
  // 履歴へスナップショットを追加します。
  undoStack.push(snapshot);
  // 履歴数が多すぎる場合は古いものを削除します。
  if (undoStack.length > 80) {
    undoStack.shift();
  }
  // 新しい変更後はやり直し履歴を消します。
  redoStack = [];
  // ボタン状態を更新します。
  updateHistoryButtons();
}

// 変更処理を履歴付きで実行します。
function commitMutation(mutator) {
  // 変更前の状態を保存します。
  pushUndo();
  // 渡された変更処理を実行します。
  mutator();
  // 変更後の画面を更新します。
  syncInterface();
}

// 元に戻します。
function undo() {
  // 履歴がない場合は終了します。
  if (undoStack.length === 0) {
    return;
  }
  // 現在状態をやり直し履歴へ保存します。
  redoStack.push(createSnapshot());
  // 一つ前の状態を取り出します。
  const snapshot = undoStack.pop();
  // 状態を復元します。
  applySnapshot(snapshot);
  // コート種別が変わった場合も外枠比率とCanvas変換を即時更新します。
  resizeCanvas();
  // ボタン状態を更新します。
  updateHistoryButtons();
  // 操作結果を通知します。
  showToast("元に戻しました");
}

// やり直します。
function redo() {
  // やり直し履歴がない場合は終了します。
  if (redoStack.length === 0) {
    return;
  }
  // 現在状態を元に戻す履歴へ保存します。
  undoStack.push(createSnapshot());
  // 次の状態を取り出します。
  const snapshot = redoStack.pop();
  // 状態を復元します。
  applySnapshot(snapshot);
  // コート種別が変わった場合も外枠比率とCanvas変換を即時更新します。
  resizeCanvas();
  // ボタン状態を更新します。
  updateHistoryButtons();
  // 操作結果を通知します。
  showToast("やり直しました");
}

// Canvasの表示サイズを調整します。
function resizeCanvas() {
  // 現在のコートサイズを取得します。
  const size = getCourtDisplaySize();
  // 通常編集画面ではボード列の余白も素材を置けるCanvasとして使います。
  if (!isFocusMode) {
    // 固定比率を解除して、列幅全体を編集領域にします。
    canvasShell.style.aspectRatio = "auto";
    // Canvas上端から画面下端までの高さを取得します。
    const top = canvasShell.getBoundingClientRect().top;
    // モバイル表示ではSTEP操作と横ツール列、通常表示ではSTEP操作分を残します。
    const controlReserve = mobileLayoutEnabled ? 106 : 42;
    // 残りの画面高を編集領域へ最大限割り当てます。
    const availableHeight = Math.max(300, window.innerHeight - top - controlReserve);
    // ボード列の幅と利用可能な高さをそのままCanvasへ割り当てます。
    canvasShell.style.width = "100%";
    canvasShell.style.height = `${availableHeight}px`;
    canvasShell.style.alignSelf = "stretch";
  } else {
    // 最大表示では画面全体を使うため比率指定を解除します。
    canvasShell.style.aspectRatio = "auto";
    // 最大表示時は横幅指定を解除します。
    canvasShell.style.width = "100%";
    canvasShell.style.height = "100%"; // 端末全体ではなく、安全領域を引いた親の高さに合わせる。
    // 最大表示時は配置指定を解除します。
    canvasShell.style.alignSelf = "stretch";
  }
  // 外枠の表示サイズを取得します。
  const rect = canvasShell.getBoundingClientRect();
  // 高解像度画面の倍率を取得します。
  const pixelRatio = Math.max(1, window.devicePixelRatio || 1);
  // Canvas内部幅を設定します。
  const nextWidth = Math.round(rect.width * pixelRatio);
  if (canvas.width !== nextWidth) canvas.width = nextWidth;
  // Canvas内部高さを設定します。
  const nextHeight = Math.round(rect.height * pixelRatio);
  if (canvas.height !== nextHeight) canvas.height = nextHeight;
  // CanvasのCSS幅を設定します。
  canvas.style.width = `${rect.width}px`;
  // CanvasのCSS高さを設定します。
  canvas.style.height = `${rect.height}px`;
  // コート全体が収まる倍率を計算します。
  const scale = Math.min(rect.width / size.width, rect.height / size.height);
  // 左右の余白を計算します。
  const offsetX = (rect.width - size.width * scale) / 2;
  // 上下の余白を計算します。
  const offsetY = (rect.height - size.height * scale) / 2;
  // 変換情報を保存します。
  viewport = { scale, offsetX, offsetY, cssWidth: rect.width, cssHeight: rect.height, pixelRatio };
  // 再描画します。
  render();
}

// 画面座標をコート座標へ変換します。
function pointerToCourt(event) {
  // Canvasの画面位置を取得します。
  const rect = canvas.getBoundingClientRect();
  // Canvas内のX座標を求めます。
  const localX = event.clientX - rect.left;
  // Canvas内のY座標を求めます。
  const localY = event.clientY - rect.top;
  // コート座標へ変換して返します。
  return {
    x: (localX - viewport.offsetX) / viewport.scale - COURT_OUTER_MARGIN,
    y: (localY - viewport.offsetY) / viewport.scale - COURT_OUTER_MARGIN
  };
}

// 座標をスローイン用外周を含む範囲内へ収めます。
function clampPoint(point, margin = 0) {
  // 現在のコートサイズを取得します。
  const size = getCourtSize();
  // 範囲内へ収めた座標を返します。
  return {
    x: Math.max(-COURT_OUTER_MARGIN + margin, Math.min(size.width + COURT_OUTER_MARGIN - margin, point.x)),
    y: Math.max(-COURT_OUTER_MARGIN + margin, Math.min(size.height + COURT_OUTER_MARGIN - margin, point.y))
  };
}

// Canvas全体を描画します。
function render() {
  // 描画倍率を取得します。
  const pixelRatio = viewport.pixelRatio || 1;
  // 変換を初期化します。
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  // Canvas全体を消去します。
  context.clearRect(0, 0, viewport.cssWidth, viewport.cssHeight);
  // 外側背景を描きます。
  context.fillStyle = "#e5e7eb";
  // 外側背景を塗ります。
  context.fillRect(0, 0, viewport.cssWidth, viewport.cssHeight);
  // コート座標系へ移動します。
  context.save();
  // コートの表示位置へ移動します。
  context.translate(viewport.offsetX, viewport.offsetY);
  // コート倍率を適用します。
  context.scale(viewport.scale, viewport.scale);
  // 外周余白の内側へ従来寸法のコート本体を配置します。
  context.translate(COURT_OUTER_MARGIN, COURT_OUTER_MARGIN);
  // コートを描画します。
  drawCourt(context);
  // 現在のSTEPを取得します。
  const step = getActiveStep();
  // STEPがある場合だけ中身を描きます。
  if (step) {
    // 取込画像・動画を戦術線より後ろへ描きます。
    step.media.forEach((mediaItem) => drawMediaItem(context, mediaItem));
    // 保存済み戦術線を描きます。
    step.lines.forEach((line) => {
      // 移動線が非表示設定の場合は描画だけを省略します。
      if (line.type === "move" && !state.showMovementLines) {
        // 次の線へ進みます。
        return;
      }
      // 対象の戦術線を描きます。
      drawTacticLine(context, line);
    });
    // 描画途中の線を表示します。
    if (drawSession) {
      // 描画中の点列を使ってプレビュー線を作ります。
      const previewPoints = drawSession.points?.length >= 2 ? drawSession.points : [drawSession.start, drawSession.current];
      // プレビュー線を描画します。
      drawTacticLine(context, {
        // プレビュー用IDを設定します。
        id: "preview",
        // 選択中の線種を設定します。
        type: drawSession.type,
        // 開始点を設定します。
        start: previewPoints[0],
        // 終了点を設定します。
        end: previewPoints[previewPoints.length - 1],
        // 曲線点列を設定します。
        points: previewPoints,
        // 選択中の線色を指定します。
        color: state.activeLineColor,
        // プレビュー表示を指定します。
        preview: true
      });
    }
    // コーンを選手より先に描きます。
    step.cones.forEach((cone) => drawCone(context, cone));
    // 現在ドラッグまたは移動線作成で選択中の選手IDを取得します。
    const activeInteractionPlayerId = getActiveInteractionPlayerId();
    // 守備マーカーを先に描きます。
    step.players.filter((player) => player.side === "defense").forEach((player) => drawPlayer(context, getPlaybackPlayer(player, step.id), player.id === activeInteractionPlayerId));
    // 攻撃マーカーを後に描きます。
    step.players.filter((player) => player.side === "offense").forEach((player) => drawPlayer(context, getPlaybackPlayer(player, step.id), player.id === activeInteractionPlayerId));
    // 全ボールを描きます。複数時は番号で識別できるようにします。
    const balls = getStepBalls(step);
    balls.forEach((ball) => drawBall(context, getPlaybackBall(ball, step.id), balls.length > 1 ? ball.label : ""));
    // コート上へ配置したテキストを最前面に描きます。
    step.texts.forEach((textItem) => drawCourtText(context, textItem));
    // 選択中のテキスト・画像・動画へ変形ハンドルを描きます。
    drawCanvasItemSelection(context);
  }
  // PNG保存にも残るよう、すべての戦術要素より手前へ著作権表記を描きます。
  drawCopyrightWatermark(context);
  // コート座標系を解除します。
  context.restore();
}

// コート右下へ小さく薄い著作権表記を描きます。
function drawCopyrightWatermark(ctx) {
  const size = getCourtSize();
  const displayScale = Math.max(0.01, Number(viewport?.scale) || 1);
  const displayFontSize = window.innerWidth <= 600 ? 7 : 9;
  const fontSize = displayFontSize / displayScale;
  const padding = 9 / displayScale;
  ctx.save();
  ctx.fillStyle = "rgba(17, 24, 39, 0.28)";
  ctx.font = `500 ${fontSize}px sans-serif`;
  ctx.textAlign = "right";
  ctx.textBaseline = "bottom";
  ctx.fillText(COPYRIGHT_TEXT, size.width - padding, size.height - padding);
  ctx.restore();
}

// 再生中の選手位置があれば表示用に合成します。
function getPlaybackPlayer(player, stepId) {
  // 再生中のSTEPと一致しない場合は元の選手を返します。
  if (!playbackVisual || playbackVisual.stepId !== stepId) {
    return player;
  }
  // 選手ごとの再生位置を取得します。
  const position = playbackVisual.players?.[player.id];
  // 再生位置がなければ元の選手を返します。
  if (!position) {
    return player;
  }
  // 元データへ再生位置だけを重ねて返します。
  return { ...player, ...position };
}

// 再生中のボール位置があれば表示用に合成します。
function getPlaybackBall(ball, stepId) {
  // 再生中のSTEPと一致しない場合は元のボールを返します。
  if (!playbackVisual || playbackVisual.stepId !== stepId) {
    return ball;
  }
  const position = playbackVisual.balls?.[ball.id] || (ball.id === "ball" ? playbackVisual.ball : null);
  if (!position) {
    return ball;
  }
  // 元データへ再生位置だけを重ねて返します。
  return { ...ball, ...position };
}

// コートを描きます。
function drawCourt(ctx) {
  // 回転前のコート寸法と現在の向きを取得します。
  const size = getBaseCourtSize();
  const rotation = normalizeCourtRotation(state.courtRotation);
  // コート線だけを回転できるよう描画状態を保存します。
  ctx.save();
  // 右向きでは回転後の左上へ原点を移して90度回転します。
  if (rotation === 90) {
    ctx.translate(size.height, 0);
    ctx.rotate(Math.PI / 2);
  // 下向きでは回転後の右下へ原点を移して180度回転します。
  } else if (rotation === 180) {
    ctx.translate(size.width, size.height);
    ctx.rotate(Math.PI);
  // 左向きでは回転後の左下へ原点を移して270度回転します。
  } else if (rotation === 270) {
    ctx.translate(0, size.width);
    ctx.rotate(-Math.PI / 2);
  }
  // 木目色で背景を塗ります。
  ctx.fillStyle = "#d7a760";
  // コート全面を塗ります。
  ctx.fillRect(0, 0, size.width, size.height);
  // 木目の板目を描きます。
  drawWoodPattern(ctx, size);
  // コートラインの基本設定を行います。
  ctx.strokeStyle = "#f8fafc";
  // コートラインの太さを設定します。
  ctx.lineWidth = 4;
  // 線端を自然につなぎます。
  ctx.lineJoin = "round";
  // 外周線を少し内側へ描きます。
  ctx.strokeRect(3, 3, size.width - 6, size.height - 6);
  // 半面と全面を描き分けます。
  if (state.courtMode === "half") {
    // FIBA半面コートを描きます。
    drawHalfCourtFiba(ctx, size);
  } else {
    // FIBA全面コートを描きます。
    drawFullCourtFiba(ctx, size);
  }
  // 選手番号やテキストは読みやすい向きを保つため、コート線の回転だけを解除します。
  ctx.restore();
}

// 木目の板目を控えめに描きます。
function drawWoodPattern(ctx, size) {
  // 木目線の色を設定します。
  ctx.strokeStyle = "rgba(91, 59, 25, 0.12)";
  // 木目線の太さを設定します。
  ctx.lineWidth = 1;
  // コート方向に合わせた板目間隔を設定します。
  const spacing = state.courtMode === "half" ? size.width / 15 : size.height / 15;
  // 半面では縦板、全面では横板として描きます。
  if (state.courtMode === "half") {
    // 横方向へ板目を繰り返します。
    for (let x = 0; x <= size.width; x += spacing) {
      // 新しい線を開始します。
      ctx.beginPath();
      // 上端へ移動します。
      ctx.moveTo(x, 0);
      // 下端へ線を伸ばします。
      ctx.lineTo(x, size.height);
      // 板目を描画します。
      ctx.stroke();
    }
  } else {
    // 縦方向へ板目を繰り返します。
    for (let y = 0; y <= size.height; y += spacing) {
      // 新しい線を開始します。
      ctx.beginPath();
      // 左端へ移動します。
      ctx.moveTo(0, y);
      // 右端へ線を伸ばします。
      ctx.lineTo(size.width, y);
      // 板目を描画します。
      ctx.stroke();
    }
  }
}

// FIBAの15m×14m比率を保った半面コートを描きます。
function drawHalfCourtFiba(ctx, size) {
  // コート幅15mを画面幅いっぱいへ変換するX倍率を計算します。
  const unitX = size.width / 15;
  // 半面の奥行14mを画面高さへ変換するY倍率を計算します。
  const unitY = size.height / 14;
  // リングなど丸さを保ちたい小物用に小さい倍率を選びます。
  const symbolUnit = Math.min(unitX, unitY);
  // コート中央Xを計算します。
  const centerX = size.width / 2;
  // リング中心のY位置を計算します。
  const hoopY = 1.575 * unitY;
  // バックボードのY位置を計算します。
  const boardY = 1.2 * unitY;
  // フリースローラインのY位置を計算します。
  const freeThrowY = 5.8 * unitY;
  // ペイントエリア幅を計算します。
  const keyWidth = 4.9 * unitX;
  // フリースロー円のX半径を計算します。
  const freeThrowRadiusX = 1.8 * unitX;
  // フリースロー円のY半径を計算します。
  const freeThrowRadiusY = 1.8 * unitY;
  // 3ポイント円弧のX半径を計算します。
  const threeRadiusX = 6.75 * unitX;
  // 3ポイント円弧のY半径を計算します。
  const threeRadiusY = 6.75 * unitY;
  // 左コーナーラインのX位置を計算します。
  const leftCornerX = 0.9 * unitX;
  // 右コーナーラインのX位置を計算します。
  const rightCornerX = size.width - 0.9 * unitX;
  // 物理寸法上の横方向距離を計算します。
  const cornerDistanceMeters = 7.5 - 0.9;
  // 3ポイント直線と円弧が接続する物理Y位置を計算します。
  const cornerJoinMeters = 1.575 + Math.sqrt(Math.max(0, 6.75 ** 2 - cornerDistanceMeters ** 2));
  // 接続点を画面Y座標へ変換します。
  const cornerJoinY = cornerJoinMeters * unitY;
  // 接続角度を物理寸法上で計算します。
  const cornerAngle = Math.atan2(cornerJoinMeters - 1.575, cornerDistanceMeters);
  // ペイントエリアを描きます。
  ctx.strokeRect(centerX - keyWidth / 2, 0, keyWidth, freeThrowY);
  // バックボードを描きます。
  ctx.beginPath();
  // バックボード左端へ移動します。
  ctx.moveTo(centerX - 0.9 * unitX, boardY);
  // バックボード右端へ線を伸ばします。
  ctx.lineTo(centerX + 0.9 * unitX, boardY);
  // バックボードを描画します。
  ctx.stroke();
  // リングを丸い記号として描きます。
  drawHoop(ctx, centerX, hoopY, symbolUnit);
  // ノーチャージセミサークルを横長表示に合わせた半楕円で描きます。
  ctx.beginPath();
  // リングからコート側へ半楕円を描きます。
  ctx.ellipse(centerX, hoopY, 1.25 * unitX, 1.25 * unitY, 0, 0, Math.PI);
  // 半楕円を描画します。
  ctx.stroke();
  // フリースロー円のコート側を実線で描きます。
  ctx.beginPath();
  // 下側の半楕円を描きます。
  ctx.ellipse(centerX, freeThrowY, freeThrowRadiusX, freeThrowRadiusY, 0, 0, Math.PI);
  // 半楕円を描画します。
  ctx.stroke();
  // フリースロー円のゴール側を破線で描きます。
  ctx.save();
  // 破線パターンを設定します。
  ctx.setLineDash([12, 10]);
  // 破線円弧を開始します。
  ctx.beginPath();
  // 上側の半楕円を描きます。
  ctx.ellipse(centerX, freeThrowY, freeThrowRadiusX, freeThrowRadiusY, 0, Math.PI, Math.PI * 2);
  // 破線円弧を描画します。
  ctx.stroke();
  // 線設定を戻します。
  ctx.restore();
  // 左右のコーナー3ポイント直線を描きます。
  ctx.beginPath();
  // 左ベースライン上へ移動します。
  ctx.moveTo(leftCornerX, 0);
  // 左接続点へ線を伸ばします。
  ctx.lineTo(leftCornerX, cornerJoinY);
  // 右ベースライン上へ移動します。
  ctx.moveTo(rightCornerX, 0);
  // 右接続点へ線を伸ばします。
  ctx.lineTo(rightCornerX, cornerJoinY);
  // コーナー直線を描画します。
  ctx.stroke();
  // 3ポイント円弧を開始します。
  ctx.beginPath();
  // 右接続点から左接続点までコート内側の楕円弧を描きます。
  ctx.ellipse(centerX, hoopY, threeRadiusX, threeRadiusY, 0, cornerAngle, Math.PI - cornerAngle);
  // 3ポイント円弧を描画します。
  ctx.stroke();
  // ハーフラインを描きます。
  ctx.beginPath();
  // 左端へ移動します。
  ctx.moveTo(0, size.height - 3);
  // 右端へ線を伸ばします。
  ctx.lineTo(size.width, size.height - 3);
  // ハーフラインを描画します。
  ctx.stroke();
  // センターサークルの半円を横長表示に合わせて描きます。
  ctx.beginPath();
  // コート内側の上半楕円を描きます。
  ctx.ellipse(centerX, size.height, 1.8 * unitX, 1.8 * unitY, 0, Math.PI, Math.PI * 2);
  // 半楕円を描画します。
  ctx.stroke();
  // レーンマークを描きます。
  drawHalfLaneMarks(ctx, centerX, keyWidth, unitX, unitY);
}

// 半面コートのレーンマークを描きます。
function drawHalfLaneMarks(ctx, centerX, keyWidth, unitX, unitY) {
  // レーンマークのY位置をメートルで定義します。
  const marks = [1.75, 2.65, 3.65, 4.65];
  // 左右のペイント境界Xを計算します。
  const leftX = centerX - keyWidth / 2;
  // 右側の境界Xを計算します。
  const rightX = centerX + keyWidth / 2;
  // 各位置へ短いマークを描きます。
  marks.forEach((meter) => {
    // Y位置を計算します。
    const y = meter * unitY;
    // 線を開始します。
    ctx.beginPath();
    // 左境界から外側へ描きます。
    ctx.moveTo(leftX, y);
    // 左側の短線を伸ばします。
    ctx.lineTo(leftX - 0.18 * unitX, y);
    // 右境界へ移動します。
    ctx.moveTo(rightX, y);
    // 右側の短線を伸ばします。
    ctx.lineTo(rightX + 0.18 * unitX, y);
    // レーンマークを描画します。
    ctx.stroke();
  });
}

// FIBA寸法比で全面コートを描きます。
function drawFullCourtFiba(ctx, size) {
  // 1mあたりの論理ピクセル数を計算します。
  const unit = size.width / 28;
  // コート中央Yを計算します。
  const centerY = size.height / 2;
  // センターラインを描きます。
  ctx.beginPath();
  // 上端へ移動します。
  ctx.moveTo(size.width / 2, 0);
  // 下端へ線を伸ばします。
  ctx.lineTo(size.width / 2, size.height);
  // センターラインを描画します。
  ctx.stroke();
  // センターサークルを描きます。
  ctx.beginPath();
  // 中央へ円を描きます。
  ctx.arc(size.width / 2, centerY, 1.8 * unit, 0, Math.PI * 2);
  // 円を描画します。
  ctx.stroke();
  // 左側のゴール周辺を描きます。
  drawFullBasketEnd(ctx, "left", size, unit);
  // 右側のゴール周辺を描きます。
  drawFullBasketEnd(ctx, "right", size, unit);
}

// 全面コートの片側ゴール周辺を描きます。
function drawFullBasketEnd(ctx, side, size, unit) {
  // 左側かどうかを判定します。
  const isLeft = side === "left";
  // コート中央Yを計算します。
  const centerY = size.height / 2;
  // リング中心Xを計算します。
  const hoopX = isLeft ? 1.575 * unit : size.width - 1.575 * unit;
  // バックボードXを計算します。
  const boardX = isLeft ? 1.2 * unit : size.width - 1.2 * unit;
  // フリースローラインXを計算します。
  const freeThrowX = isLeft ? 5.8 * unit : size.width - 5.8 * unit;
  // ペイントエリア幅を計算します。
  const keyWidth = 4.9 * unit;
  // ペイントエリアの開始Xを計算します。
  const keyX = isLeft ? 0 : freeThrowX;
  // ペイントエリア長さを計算します。
  const keyLength = 5.8 * unit;
  // ペイントエリアを描きます。
  ctx.strokeRect(keyX, centerY - keyWidth / 2, keyLength, keyWidth);
  // バックボードを描きます。
  ctx.beginPath();
  // 上端へ移動します。
  ctx.moveTo(boardX, centerY - 0.9 * unit);
  // 下端へ線を伸ばします。
  ctx.lineTo(boardX, centerY + 0.9 * unit);
  // バックボードを描画します。
  ctx.stroke();
  // リングを描きます。
  drawHoop(ctx, hoopX, centerY, unit);
  // ノーチャージセミサークルを描きます。
  ctx.beginPath();
  // コート中央側へ半円を描きます。
  if (isLeft) {
    // 左ゴールは右向きの半円を描きます。
    ctx.arc(hoopX, centerY, 1.25 * unit, -Math.PI / 2, Math.PI / 2);
  } else {
    // 右ゴールは左向きの半円を描きます。
    ctx.arc(hoopX, centerY, 1.25 * unit, Math.PI / 2, Math.PI * 1.5);
  }
  // 半円を描画します。
  ctx.stroke();
  // フリースロー円を描きます。
  drawFullFreeThrowCircle(ctx, freeThrowX, centerY, 1.8 * unit, isLeft);
  // 3ポイントラインを描きます。
  drawFullThreePoint(ctx, hoopX, centerY, isLeft, size, unit);
  // レーンマークを描きます。
  drawFullLaneMarks(ctx, isLeft, centerY, keyWidth, unit, size);
}

// 全面コートのフリースロー円を実線と破線で描き分けます。
function drawFullFreeThrowCircle(ctx, x, y, radius, isLeft) {
  // コート中央側の半円を実線で描きます。
  ctx.beginPath();
  // 左ゴールは右半円、右ゴールは左半円を描きます。
  ctx.arc(x, y, radius, isLeft ? -Math.PI / 2 : Math.PI / 2, isLeft ? Math.PI / 2 : Math.PI * 1.5);
  // 実線半円を描画します。
  ctx.stroke();
  // ゴール側の半円を破線で描きます。
  ctx.save();
  // 破線パターンを設定します。
  ctx.setLineDash([10, 8]);
  // 破線半円を開始します。
  ctx.beginPath();
  // 反対側の半円を描きます。
  ctx.arc(x, y, radius, isLeft ? Math.PI / 2 : -Math.PI / 2, isLeft ? Math.PI * 1.5 : Math.PI / 2);
  // 破線半円を描画します。
  ctx.stroke();
  // 線設定を戻します。
  ctx.restore();
}

// 全面コートの3ポイントラインを描きます。
function drawFullThreePoint(ctx, hoopX, centerY, isLeft, size, unit) {
  // 3ポイント半径を計算します。
  const radius = 6.75 * unit;
  // 上側コーナーラインのY位置を計算します。
  const topY = 0.9 * unit;
  // 下側コーナーラインのY位置を計算します。
  const bottomY = size.height - 0.9 * unit;
  // 円弧との接続距離を計算します。
  const joinOffset = Math.sqrt(Math.max(0, radius ** 2 - (centerY - topY) ** 2));
  // 円弧接続Xを計算します。
  const joinX = isLeft ? hoopX + joinOffset : hoopX - joinOffset;
  // 上下のコーナー直線を描きます。
  ctx.beginPath();
  // 上側ベースラインから開始します。
  ctx.moveTo(isLeft ? 0 : size.width, topY);
  // 上側接続点へ線を伸ばします。
  ctx.lineTo(joinX, topY);
  // 下側ベースラインへ移動します。
  ctx.moveTo(isLeft ? 0 : size.width, bottomY);
  // 下側接続点へ線を伸ばします。
  ctx.lineTo(joinX, bottomY);
  // コーナー直線を描画します。
  ctx.stroke();
  // 接続点の角度を計算します。
  const topAngle = Math.atan2(topY - centerY, joinX - hoopX);
  // 下側接続点の角度を計算します。
  const bottomAngle = Math.atan2(bottomY - centerY, joinX - hoopX);
  // 円弧を開始します。
  ctx.beginPath();
  // 左右に応じてコート中央側の円弧を描きます。
  if (isLeft) {
    // 左側は右向きの円弧を描きます。
    ctx.arc(hoopX, centerY, radius, topAngle, bottomAngle);
  } else {
    // 右側は左向きの円弧を反時計回りで描きます。
    ctx.arc(hoopX, centerY, radius, topAngle, bottomAngle, true);
  }
  // 円弧を描画します。
  ctx.stroke();
}

// 全面コートのレーンマークを描きます。
function drawFullLaneMarks(ctx, isLeft, centerY, keyWidth, unit, size) {
  // ベースラインからのレーンマーク位置を定義します。
  const marks = [1.75, 2.65, 3.65, 4.65];
  // 上側のペイント境界Yを計算します。
  const topY = centerY - keyWidth / 2;
  // 下側のペイント境界Yを計算します。
  const bottomY = centerY + keyWidth / 2;
  // 各位置へ短いマークを描きます。
  marks.forEach((meter) => {
    // 左右方向を考慮してX位置を計算します。
    const x = isLeft ? meter * unit : size.width - meter * unit;
    // 線を開始します。
    ctx.beginPath();
    // 上境界から外側へ描きます。
    ctx.moveTo(x, topY);
    // 上側短線を伸ばします。
    ctx.lineTo(x, topY - 0.18 * unit);
    // 下境界へ移動します。
    ctx.moveTo(x, bottomY);
    // 下側短線を伸ばします。
    ctx.lineTo(x, bottomY + 0.18 * unit);
    // レーンマークを描画します。
    ctx.stroke();
  });
}

// リングを見やすく描きます。
function drawHoop(ctx, x, y, unit) {
  // リングの描画状態を保存します。
  ctx.save();
  // リングをオレンジ色にします。
  ctx.strokeStyle = "#ea580c";
  // リング線を少し太くします。
  ctx.lineWidth = 5;
  // リング円を開始します。
  ctx.beginPath();
  // 実寸に近い直径0.45mの円を描きます。
  ctx.arc(x, y, 0.225 * unit, 0, Math.PI * 2);
  // リングを描画します。
  ctx.stroke();
  // 描画状態を戻します。
  ctx.restore();
}

// 練習用コーンを描きます。
function drawCone(ctx, cone) {
  // 描画状態を保存します。
  ctx.save();
  // コーン色を赤または青から選びます。
  const fillColor = cone.color === "blue" ? "#2563eb" : "#dc2626";
  // コーン枠色を濃く設定します。
  const strokeColor = cone.color === "blue" ? "#1e3a8a" : "#7f1d1d";
  // コーン本体の三角形を開始します。
  ctx.beginPath();
  // 上端へ移動します。
  ctx.moveTo(cone.x, cone.y - CONE_HEIGHT / 2);
  // 右下へ線を引きます。
  ctx.lineTo(cone.x + CONE_WIDTH / 2, cone.y + CONE_HEIGHT / 2 - 7);
  // 左下へ線を引きます。
  ctx.lineTo(cone.x - CONE_WIDTH / 2, cone.y + CONE_HEIGHT / 2 - 7);
  // 三角形を閉じます。
  ctx.closePath();
  // 本体色を設定します。
  ctx.fillStyle = fillColor;
  // 本体を塗ります。
  ctx.fill();
  // 枠色を設定します。
  ctx.strokeStyle = strokeColor;
  // 枠線の太さを設定します。
  ctx.lineWidth = 3;
  // 枠を描きます。
  ctx.stroke();
  // コーン中央の白帯を描きます。
  ctx.beginPath();
  // 白帯の左上へ移動します。
  ctx.moveTo(cone.x - CONE_WIDTH * 0.22, cone.y + 2);
  // 白帯の右上へ進みます。
  ctx.lineTo(cone.x + CONE_WIDTH * 0.22, cone.y + 2);
  // 白帯の右下へ進みます。
  ctx.lineTo(cone.x + CONE_WIDTH * 0.31, cone.y + 9);
  // 白帯の左下へ進みます。
  ctx.lineTo(cone.x - CONE_WIDTH * 0.31, cone.y + 9);
  // 白帯を閉じます。
  ctx.closePath();
  // 白帯を半透明の白にします。
  ctx.fillStyle = "rgba(255,255,255,0.92)";
  // 白帯を塗ります。
  ctx.fill();
  // コーン台座を描きます。
  ctx.fillStyle = fillColor;
  // 台座の角丸長方形を描きます。
  ctx.fillRect(cone.x - CONE_WIDTH * 0.65, cone.y + CONE_HEIGHT / 2 - 8, CONE_WIDTH * 1.3, 9);
  // 台座枠を描きます。
  ctx.strokeRect(cone.x - CONE_WIDTH * 0.65, cone.y + CONE_HEIGHT / 2 - 8, CONE_WIDTH * 1.3, 9);
  // 描画状態を戻します。
  ctx.restore();
}

// ドラッグ中または移動線を描いている選手IDを返します。
function getActiveInteractionPlayerId() {
  // 選択ツールで選手をドラッグしている場合は対象選手IDを返します。
  if (dragSession?.target?.type === "player") {
    // ドラッグ対象の選手IDを返します。
    return dragSession.target.id;
  }
  // 移動・ドリブル・スクリーン線を選手から描いている場合は対象選手IDを返します。
  if (drawSession?.playerId && isMovementLineType(drawSession.type)) {
    // 描画開始選手のIDを返します。
    return drawSession.playerId;
  }
  // 選手が選択されていない場合はnullを返します。
  return null;
}

// 選手マーカーを描きます。
function drawPlayer(ctx, player, isActive = false) {
  // 攻撃側かどうかを判定します。
  const isOffense = player.side === "offense";
  // 現在選択中の選手表示設定を取得します。
  const playerStyle = getPlayerStyle();
  // 選択中は攻撃側を少し明るい青、守備側を薄い赤へ変更します。
  ctx.fillStyle = isActive ? (isOffense ? "#60a5fa" : "#fee2e2") : (isOffense ? "#1d4ed8" : "#ffffff");
  // 選択中は枠色も少し明るくして対象を見分けやすくします。
  ctx.strokeStyle = isActive ? (isOffense ? "#1e40af" : "#ef4444") : (isOffense ? "#172554" : "#b91c1c");
  // 選手サイズに対応するマーカー枠の太さを設定します。
  ctx.lineWidth = playerStyle.lineWidth;
  // マーカー円を開始します。
  ctx.beginPath();
  // 選手位置に選択中サイズの円を描きます。
  ctx.arc(player.x, player.y, playerStyle.radius, 0, Math.PI * 2);
  // 円を塗ります。
  ctx.fill();
  // 円の枠を描きます。
  ctx.stroke();
  // 文字色を設定します。
  ctx.fillStyle = isOffense ? "#ffffff" : "#b91c1c";
  // 文字配置を中央にします。
  ctx.textAlign = "center";
  // 文字の縦位置を中央にします。
  ctx.textBaseline = "middle";
  // 選手サイズに対応する文字サイズを設定します。
  ctx.font = `800 ${playerStyle.fontSize}px sans-serif`;
  // 守備側にはXを付けて表示します。
  const markerText = isOffense ? player.label : `×${player.label}`;
  // 選手番号を描きます。
  ctx.fillText(markerText, player.x, player.y + 1);
}

// ボールを描きます。
function drawBall(ctx, ball, label = "") {
  const ballRadius = getBallRadius();
  // ボール以外の描画設定へ影響しないように現在状態を保存します。
  ctx.save();
  // 左上に明るさを置いたグラデーションでボールの丸みを表現します。
  const ballFill = ctx.createRadialGradient(
    ball.x - ballRadius * 0.36,
    ball.y - ballRadius * 0.42,
    ballRadius * 0.08,
    ball.x,
    ball.y,
    ballRadius * 1.08
  );
  ballFill.addColorStop(0, "#fdba74");
  ballFill.addColorStop(0.48, "#f97316");
  ballFill.addColorStop(1, "#c2410c");
  // ボールの塗り色を設定します。
  ctx.fillStyle = ballFill;
  // ボールの枠色を設定します。
  ctx.strokeStyle = "#431407";
  // ボールの枠を設定します。
  ctx.lineWidth = 2.6;
  // ボール円を開始します。
  ctx.beginPath();
  // ボール位置に円を描きます。
  ctx.arc(ball.x, ball.y, ballRadius, 0, Math.PI * 2);
  // ボールを塗ります。
  ctx.fill();
  // ボール枠を描きます。
  ctx.stroke();
  // 縫い目をボールの内側だけへ収めます。
  ctx.save();
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, Math.max(1, ballRadius - 1.2), 0, Math.PI * 2);
  ctx.clip();
  ctx.strokeStyle = "#57210f";
  ctx.lineWidth = 1.9;
  ctx.lineCap = "round";
  // 中央の縦の縫い目を描きます。
  ctx.beginPath();
  ctx.moveTo(ball.x, ball.y - ballRadius);
  ctx.lineTo(ball.x, ball.y + ballRadius);
  ctx.stroke();
  // 中央の横の縫い目を描きます。
  ctx.beginPath();
  ctx.moveTo(ball.x - ballRadius, ball.y);
  ctx.lineTo(ball.x + ballRadius, ball.y);
  ctx.stroke();
  // 左右の曲線でバスケットボール特有のパネル形状を描きます。
  ctx.beginPath();
  ctx.moveTo(ball.x, ball.y - ballRadius);
  ctx.bezierCurveTo(
    ball.x - ballRadius * 0.78,
    ball.y - ballRadius * 0.62,
    ball.x - ballRadius * 0.78,
    ball.y + ballRadius * 0.62,
    ball.x,
    ball.y + ballRadius
  );
  ctx.moveTo(ball.x, ball.y - ballRadius);
  ctx.bezierCurveTo(
    ball.x + ballRadius * 0.78,
    ball.y - ballRadius * 0.62,
    ball.x + ballRadius * 0.78,
    ball.y + ballRadius * 0.62,
    ball.x,
    ball.y + ballRadius
  );
  ctx.stroke();
  ctx.restore();
  // 複数ボール時だけ小さな番号バッジを重ね、動作対象を判別できるようにします。
  if (label) {
    const badgeRadius = Math.max(6, ballRadius * 0.58);
    const badgeX = ball.x + ballRadius * 0.78;
    const badgeY = ball.y - ballRadius * 0.78;
    ctx.beginPath();
    ctx.fillStyle = "rgba(17, 24, 39, 0.92)";
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = Math.max(1, 1.3 / Math.max(0.01, viewport.scale));
    ctx.arc(badgeX, badgeY, badgeRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.font = `800 ${Math.max(8, badgeRadius * 1.25)}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(label), badgeX, badgeY + 0.5);
  }
  // 描画前の設定へ戻します。
  ctx.restore();
}

// テキストの概算幅をコート座標で計算します。
function estimateTextWidth(value, fontSize) {
  // 文字列をUnicode文字単位の配列へ変換します。
  const characters = Array.from(String(value ?? ""));
  // 半角文字と全角文字の幅を分けて合計します。
  return characters.reduce((total, character) => total + (/^[\x00-\xff]$/.test(character) ? fontSize * 0.62 : fontSize), 0);
}

// 配置テキストの当たり判定領域を返します。
function getTextBounds(textItem) {
  // テキストの文字サイズを取得します。
  const fontSize = Number(textItem.fontSize ?? TEXT_FONT_SIZE);
  // テキストの拡大率を取得します。
  const scale = Math.max(0.25, Math.min(5, Number(textItem.scale) || 1));
  // 左右の余白を含む幅を計算します。
  const width = (Math.max(fontSize, estimateTextWidth(textItem.text, fontSize)) + 18) * scale;
  // 上下の余白を含む高さを計算します。
  const height = fontSize * 1.35 * scale;
  // 中央座標から矩形範囲を返します。
  return { left: textItem.x - width / 2, right: textItem.x + width / 2, top: textItem.y - height / 2, bottom: textItem.y + height / 2, width, height };
}

// コート上へ自由配置したテキストを描きます。
function drawCourtText(ctx, textItem) {
  // 描画状態を保存します。
  ctx.save();
  // 文字サイズを取得します。
  const fontSize = Number(textItem.fontSize ?? TEXT_FONT_SIZE);
  // テキスト中央へ描画原点を移します。
  ctx.translate(textItem.x, textItem.y);
  // 自由回転を適用します。
  ctx.rotate(Number(textItem.rotation) || 0);
  // 自由な拡大縮小を適用します。
  const scale = Math.max(0.25, Math.min(5, Number(textItem.scale) || 1));
  ctx.scale(scale, scale);
  // 選択した日本語対応フォントを設定します。
  const fontFamily = TEXT_FONTS[normalizeTextFont(textItem.font)].family;
  ctx.font = `800 ${fontSize}px ${fontFamily}`;
  // 文字を中央基準で配置します。
  ctx.textAlign = "center";
  // 文字を縦方向も中央基準で配置します。
  ctx.textBaseline = "middle";
  // 縁ありを選んだテキストだけ、木目上でも読める白い縁取りを描きます。
  if (textItem.outline !== false) {
    ctx.strokeStyle = "rgba(255, 255, 255, 0.92)";
    ctx.lineWidth = Math.max(5, fontSize * 0.22);
    ctx.lineJoin = "round";
    ctx.strokeText(String(textItem.text ?? ""), 0, 0);
  }
  // 選択した線色と同じ文字色を設定します。
  ctx.fillStyle = LINE_COLORS[textItem.color] ?? LINE_COLORS.black;
  // テキスト本体を描きます。
  ctx.fillText(String(textItem.text ?? ""), 0, 0);
  // 描画状態を戻します。
  ctx.restore();
}

// 回転した矩形内に点があるか確認します。
function pointInRotatedRect(point, item, width, height, padding = 0) {
  const angle = -(Number(item.rotation) || 0);
  const dx = point.x - item.x;
  const dy = point.y - item.y;
  const localX = dx * Math.cos(angle) - dy * Math.sin(angle);
  const localY = dx * Math.sin(angle) + dy * Math.cos(angle);
  return Math.abs(localX) <= width / 2 + padding && Math.abs(localY) <= height / 2 + padding;
}

// ローカル座標を素材の回転を反映したコート座標へ変換します。
function itemLocalToCourt(item, localX, localY) {
  const angle = Number(item.rotation) || 0;
  return {
    x: item.x + localX * Math.cos(angle) - localY * Math.sin(angle),
    y: item.y + localX * Math.sin(angle) + localY * Math.cos(angle)
  };
}

// テキスト・画像・動画の外形寸法を返します。
function getCanvasItemSize(target, item) {
  if (target.type === "text") {
    const bounds = getTextBounds(item);
    return { width: bounds.width, height: bounds.height };
  }
  return {
    width: Math.max(40, Number(item.width) || 260),
    height: Math.max(40, Number(item.height) || 160)
  };
}

// 選択情報に対応するテキストまたは素材を返します。
function getSelectedCanvasItem(target = selectedCanvasItem) {
  const step = getActiveStep();
  if (!step || !target) {
    return null;
  }
  if (target.type === "text") {
    return step.texts.find((item) => item.id === target.id) ?? null;
  }
  if (target.type === "media") {
    return step.media.find((item) => item.id === target.id) ?? null;
  }
  return null;
}

// 手動配置は素材の大きさに関係なく、余白を含むCanvasの端まで中心を動かせます。
// 操作用ハンドルだけは、指でつかめるように表示端から少し内側に置きます。
function clampCanvasPoint(point, insetPx = 0) {
  const { scale, offsetX, offsetY, cssWidth, cssHeight } = viewport;
  if (scale <= 0) return { x: point.x, y: point.y };
  const minX = (insetPx - offsetX) / scale - COURT_OUTER_MARGIN;
  const maxX = (cssWidth - insetPx - offsetX) / scale - COURT_OUTER_MARGIN;
  const minY = (insetPx - offsetY) / scale - COURT_OUTER_MARGIN;
  const maxY = (cssHeight - insetPx - offsetY) / scale - COURT_OUTER_MARGIN;
  return {
    x: Math.max(minX, Math.min(maxX, point.x)),
    y: Math.max(minY, Math.min(maxY, point.y))
  };
}

// 画像・動画要素を非同期で準備し、再描画用キャッシュへ保存します。
function ensureMediaElement(mediaItem) {
  const cacheKey = mediaItem.assetId || mediaItem.src || mediaItem.id;
  if (mediaElementCache.has(cacheKey)) {
    return mediaElementCache.get(cacheKey);
  }
  const entry = { element: null, status: "loading", url: "", error: "" };
  mediaElementCache.set(cacheKey, entry);
  entry.ready = (async () => {
    try {
      if (mediaItem.type === "video") {
        const blob = await resolveVideoBlob(mediaItem);
        if (!blob) {
          throw new Error("動画ファイルが端末またはOneDriveにありません");
        }
        entry.url = URL.createObjectURL(blob);
        const video = document.createElement("video");
        video.muted = true;
        video.loop = true;
        video.playsInline = true;
        video.preload = "metadata";
        video.src = entry.url;
        await new Promise((resolve, reject) => {
          video.addEventListener("loadeddata", resolve, { once: true });
          video.addEventListener("error", () => reject(new Error("動画を再生できません")), { once: true });
          video.load();
        });
        entry.element = video;
      } else {
        const image = new Image();
        image.src = mediaItem.src;
        await new Promise((resolve, reject) => {
          image.addEventListener("load", resolve, { once: true });
          image.addEventListener("error", () => reject(new Error("画像を表示できません")), { once: true });
        });
        entry.element = image;
      }
      entry.status = "ready";
      render();
      return entry;
    } catch (error) {
      entry.status = "error";
      entry.error = error.message;
      render();
      return entry;
    }
  })();
  return entry;
}

// 再生中の取込動画をCanvasへ連続反映します。
function ensureMediaRenderLoop() {
  if (mediaRenderFrame) {
    return;
  }
  const frame = () => {
    const hasPlayingVideo = [...mediaElementCache.values()].some((entry) => entry.element?.tagName === "VIDEO" && !entry.element.paused && !entry.element.ended);
    if (!hasPlayingVideo) {
      mediaRenderFrame = null;
      return;
    }
    render();
    mediaRenderFrame = window.requestAnimationFrame(frame);
  };
  mediaRenderFrame = window.requestAnimationFrame(frame);
}

// 取込画像・動画をCanvasへ描画します。
function drawMediaItem(ctx, mediaItem) {
  const entry = ensureMediaElement(mediaItem);
  const width = Math.max(40, Number(mediaItem.width) || 260);
  const height = Math.max(40, Number(mediaItem.height) || 160);
  ctx.save();
  ctx.translate(mediaItem.x, mediaItem.y);
  ctx.rotate(Number(mediaItem.rotation) || 0);
  if (entry.status === "ready" && entry.element) {
    ctx.drawImage(entry.element, -width / 2, -height / 2, width, height);
    if (mediaItem.type === "video" && entry.element.paused) {
      ctx.fillStyle = "rgba(17, 24, 39, 0.56)";
      ctx.beginPath();
      ctx.arc(0, 0, Math.min(width, height) * 0.12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      const icon = Math.min(width, height) * 0.1;
      ctx.beginPath();
      ctx.moveTo(-icon * 0.3, -icon * 0.55);
      ctx.lineTo(icon * 0.65, 0);
      ctx.lineTo(-icon * 0.3, icon * 0.55);
      ctx.closePath();
      ctx.fill();
    }
  } else {
    ctx.fillStyle = "rgba(255, 255, 255, 0.88)";
    ctx.fillRect(-width / 2, -height / 2, width, height);
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 2;
    ctx.strokeRect(-width / 2, -height / 2, width, height);
    ctx.fillStyle = "#475569";
    ctx.font = `700 ${Math.max(12, Math.min(22, height * 0.12))}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(entry.status === "error" ? entry.error : "読み込み中…", 0, 0, width - 20);
  }
  ctx.restore();
}

// 選択中素材へ移動・拡大縮小・回転用の枠とハンドルを描きます。
function drawCanvasItemSelection(ctx) {
  if (selectedCanvasItem && !["text", "media"].includes(selectedCanvasItem.type)
      && state.activeTool === "select" && !playbackTimer) {
    const step = getActiveStep();
    const collections = { player: step.players, ball: getStepBalls(step), cone: step.cones, line: step.lines };
    const selected = collections[selectedCanvasItem.type]?.find((item) => item.id === selectedCanvasItem.id);
    if (!selected) return;
    ctx.save();
    ctx.strokeStyle = "#2563eb";
    ctx.lineWidth = 2 / Math.max(0.01, viewport.scale);
    ctx.setLineDash([7 / viewport.scale, 5 / viewport.scale]);
    ctx.beginPath();
    if (selectedCanvasItem.type === "line") {
      const points = selected.points?.length >= 2 ? selected.points : [selected.start, selected.end];
      points.forEach((point, index) => index ? ctx.lineTo(point.x, point.y) : ctx.moveTo(point.x, point.y));
    } else {
      const radius = selectedCanvasItem.type === "player" ? getPlayerRadius()
        : selectedCanvasItem.type === "ball" ? getBallRadius() : CONE_WIDTH;
      ctx.arc(selected.x, selected.y, radius + 6 / viewport.scale, 0, Math.PI * 2);
    }
    ctx.stroke();
    ctx.restore();
    return;
  }
  const item = getSelectedCanvasItem();
  if (!item || !selectedCanvasItem || state.activeTool !== "select" || playbackTimer) {
    return;
  }
  const size = getCanvasItemSize(selectedCanvasItem, item);
  const handleRadius = 9 / Math.max(0.01, viewport.scale);
  ctx.save();
  ctx.strokeStyle = "#2563eb";
  ctx.lineWidth = 2 / Math.max(0.01, viewport.scale);
  ctx.save();
  ctx.translate(item.x, item.y);
  ctx.rotate(Number(item.rotation) || 0);
  ctx.setLineDash([7 / Math.max(0.01, viewport.scale), 5 / Math.max(0.01, viewport.scale)]);
  ctx.strokeRect(-size.width / 2, -size.height / 2, size.width, size.height);
  ctx.restore();
  const { resize, rotate } = getCanvasItemHandles(item, size);
  // 回転ハンドルの短い軸は素材の中心方向に描きます。
  const angle = Math.atan2(item.y - rotate.y, item.x - rotate.x);
  const stem = 28 / Math.max(0.01, viewport.scale);
  ctx.beginPath();
  ctx.moveTo(rotate.x + Math.cos(angle) * stem, rotate.y + Math.sin(angle) * stem);
  ctx.lineTo(rotate.x, rotate.y);
  ctx.stroke();
  ctx.fillStyle = "#ffffff";
  [resize, rotate].forEach((handle) => {
    ctx.beginPath();
    ctx.arc(handle.x, handle.y, handleRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });
  ctx.restore();
}

// 素材が画面からはみ出しても、ハンドルだけを見える位置に移します。
// 描画と当たり判定には必ず同じ位置を使います。
function getCanvasItemHandles(item, size) {
  const scale = Math.max(0.01, viewport.scale);
  const gap = 36 / scale;
  const fit = (x, y) => clampCanvasPoint(itemLocalToCourt(item, x, y), 12);
  let rotate = fit(0, -size.height / 2 - 28 / scale);
  if (distance(rotate, item) < 24 / scale) {
    rotate = fit(0, size.height / 2 + 28 / scale);
  }
  let resize = fit(size.width / 2, size.height / 2);
  // 端や角で中心や回転ハンドルに重なる場合、内側に操作場所を確保します。
  const court = getCourtSize();
  const dx = item.x < court.width / 2 ? gap : -gap;
  const dy = item.y < court.height / 2 ? gap : -gap;
  if (distance(rotate, item) < 24 / scale) {
    rotate = clampCanvasPoint({ x: item.x, y: item.y + dy }, 12);
  }
  if (distance(resize, item) < 20 / scale || distance(resize, rotate) < gap) {
    resize = clampCanvasPoint({ x: item.x + dx, y: item.y + dy }, 12);
    if (distance(resize, rotate) < gap) {
      resize = clampCanvasPoint({ x: item.x + 2 * dx, y: item.y }, 12);
    }
  }
  return { resize, rotate };
}

// ハンドルの判定が重なる小さな素材でも中心をつかんで移動できます。
function findCanvasItemTransformHandle(point) {
  const item = getSelectedCanvasItem();
  if (!item) return null;
  const handles = getCanvasItemHandles(item, getCanvasItemSize(selectedCanvasItem, item));
  const resize = distance(point, handles.resize);
  const rotate = distance(point, handles.rotate);
  const nearest = Math.min(resize, rotate);
  if (nearest > 18 / Math.max(0.01, viewport.scale) || nearest >= distance(point, item)) return null;
  return rotate < resize ? "rotate" : "resize";
}

// 取込動画の再生・停止を切り替えます。
async function toggleImportedVideo(mediaItem) {
  const entry = ensureMediaElement(mediaItem);
  await entry.ready;
  if (entry.status !== "ready" || !entry.element) {
    showToast(entry.error || "動画を読み込めません");
    return;
  }
  if (entry.element.paused) {
    await entry.element.play();
    ensureMediaRenderLoop();
    showToast("動画を再生します");
  } else {
    entry.element.pause();
    render();
    showToast("動画を停止しました");
  }
}

// 戦術線を種類別に描きます。
function drawTacticLine(ctx, line) {
  // 開始点と終了点がない場合は終了します。
  if (!line.start || !line.end) {
    return;
  }
  // 曲線点列があれば利用し、なければ開始点と終了点を利用します。
  const points = line.points?.length >= 2 ? line.points : [line.start, line.end];
  // 描画状態を保存します。
  ctx.save();
  // プレビュー中は薄くします。
  ctx.globalAlpha = line.preview ? 0.62 : 1;
  // 保存された色名から実際の色を取得します。
  const lineColor = LINE_COLORS[line.color] ?? LINE_COLORS.black;
  // 戦術線の色を設定します。
  ctx.strokeStyle = lineColor;
  // 戦術線の塗り色を設定します。
  ctx.fillStyle = lineColor;
  // 戦術線の太さを設定します。
  ctx.lineWidth = line.type === "free" ? 5 : 7;
  // 線端を丸くします。
  ctx.lineCap = "round";
  // 線のつなぎ目を丸くします。
  ctx.lineJoin = "round";
  // 自由線の場合は矢印なしの曲線を描きます。
  if (line.type === "free") {
    // フリーハンド線を描きます。
    drawSmoothPath(ctx, points);
    // 描画状態を復元します。
    ctx.restore();
    // 処理を終了します。
    return;
  }
  // パス線の場合は点線を設定します。
  if (line.type === "pass") {
    // 点線パターンを設定します。
    ctx.setLineDash([18, 14]);
  }
  // ドリブル線の場合は自由曲線または直線の点列に沿って波線を描きます。
  if (isDribbleLineType(line.type)) {
    // 波線矢印を描きます。
    drawWavyPathArrow(ctx, points);
    // 描画状態を復元します。
    ctx.restore();
    // 処理を終了します。
    return;
  }
  // スクリーン線の場合は移動軌道の終点にT字記号を描きます。
  if (isScreenLineType(line.type)) {
    // 曲線または直線のスクリーン移動を描きます。
    drawScreenPath(ctx, points);
    // 描画状態を復元します。
    ctx.restore();
    // 処理を終了します。
    return;
  }
  // 移動線の場合は指で描いた軌道に矢印を付けます。
  if (line.type === "move") {
    // 曲線矢印を描きます。
    drawPathArrow(ctx, points);
    // 描画状態を復元します。
    ctx.restore();
    // 処理を終了します。
    return;
  }
  // パス線は直線矢印として描きます。
  drawArrow(ctx, line.start, line.end);
  // 描画状態を復元します。
  ctx.restore();
}

// 点列をなめらかな線として描きます。
function drawSmoothPath(ctx, points) {
  // 点が2つ未満なら描画しません。
  if (!points || points.length < 2) {
    return;
  }
  // パスを開始します。
  ctx.beginPath();
  // 最初の点へ移動します。
  ctx.moveTo(points[0].x, points[0].y);
  // 2点だけの場合は直線を描きます。
  if (points.length === 2) {
    // 終点へ線を伸ばします。
    ctx.lineTo(points[1].x, points[1].y);
  } else {
    // 中間点を使って二次曲線を連続させます。
    for (let index = 1; index < points.length - 1; index += 1) {
      // 現在点を取得します。
      const current = points[index];
      // 次の点を取得します。
      const next = points[index + 1];
      // 2点の中間Xを計算します。
      const midX = (current.x + next.x) / 2;
      // 2点の中間Yを計算します。
      const midY = (current.y + next.y) / 2;
      // 現在点を制御点として中間点まで曲線を描きます。
      ctx.quadraticCurveTo(current.x, current.y, midX, midY);
    }
    // 最後の点へ曲線をつなぎます。
    const beforeLast = points[points.length - 2];
    // 最終点を取得します。
    const last = points[points.length - 1];
    // 最終点まで曲線を描きます。
    ctx.quadraticCurveTo(beforeLast.x, beforeLast.y, last.x, last.y);
  }
  // パスを描画します。
  ctx.stroke();
}

// 点列に沿った矢印を描きます。
function drawPathArrow(ctx, points) {
  // 曲線本体を描きます。
  drawSmoothPath(ctx, points);
  // 最後の点を取得します。
  const end = points[points.length - 1];
  // 最後から2番目の点を取得します。
  const previous = points[Math.max(0, points.length - 2)];
  // 終端方向を計算します。
  const angle = Math.atan2(end.y - previous.y, end.x - previous.x);
  // 矢印頭を描きます。
  drawArrowHead(ctx, end, angle);
}

// 点列に沿った波線矢印を描きます。
function drawWavyPathArrow(ctx, points) {
  // 点列を等間隔へ再サンプリングします。
  const samples = resamplePath(points, 7);
  // サンプルが少ない場合は通常矢印へ切り替えます。
  if (samples.length < 2) {
    drawPathArrow(ctx, points);
    return;
  }
  // 波線を開始します。
  ctx.beginPath();
  // 最初の点へ移動します。
  ctx.moveTo(samples[0].x, samples[0].y);
  // 各サンプル点へ波のずれを加えます。
  samples.forEach((sample, index) => {
    // 最初の点はすでに移動済みなので飛ばします。
    if (index === 0) {
      return;
    }
    // 前の点を取得します。
    const previous = samples[index - 1];
    // 次の点を取得します。
    const next = samples[Math.min(samples.length - 1, index + 1)];
    // 接線Xを計算します。
    const dx = next.x - previous.x;
    // 接線Yを計算します。
    const dy = next.y - previous.y;
    // 接線長を計算します。
    const length = Math.max(1, Math.hypot(dx, dy));
    // 法線Xを計算します。
    const normalX = -dy / length;
    // 法線Yを計算します。
    const normalY = dx / length;
    // 波のずれ量を計算します。
    const offset = Math.sin(index * 0.9) * 10;
    // 波を加えたX座標を計算します。
    const x = sample.x + normalX * offset;
    // 波を加えたY座標を計算します。
    const y = sample.y + normalY * offset;
    // 波線を次の点へ伸ばします。
    ctx.lineTo(x, y);
  });
  // 波線を描画します。
  ctx.stroke();
  // 最終点を取得します。
  const end = points[points.length - 1];
  // 最後から2番目の点を取得します。
  const previous = points[Math.max(0, points.length - 2)];
  // 終端角度を計算します。
  const angle = Math.atan2(end.y - previous.y, end.x - previous.x);
  // 矢印頭を描きます。
  drawArrowHead(ctx, end, angle);
}

// 点列を一定間隔へ再サンプリングします。
function resamplePath(points, spacing) {
  // 点列が不足している場合はそのまま返します。
  if (!points || points.length < 2) {
    return points ?? [];
  }
  // 結果配列を最初の点で開始します。
  const result = [{ ...points[0] }];
  // 前回追加した点を保持します。
  let previous = { ...points[0] };
  // 元の点列を順番に処理します。
  for (let index = 1; index < points.length; index += 1) {
    // 現在の目標点を取得します。
    const target = points[index];
    // 区間距離を計算します。
    let segmentLength = distance(previous, target);
    // 区間が間隔より長い間は補間点を追加します。
    while (segmentLength >= spacing) {
      // 間隔分の補間率を計算します。
      const ratio = spacing / segmentLength;
      // 次のX座標を計算します。
      const x = previous.x + (target.x - previous.x) * ratio;
      // 次のY座標を計算します。
      const y = previous.y + (target.y - previous.y) * ratio;
      // 補間点を作ります。
      previous = { x, y };
      // 補間点を結果へ追加します。
      result.push(previous);
      // 残り距離を再計算します。
      segmentLength = distance(previous, target);
    }
    // 区間終端を次の基準点にします。
    previous = { ...target };
  }
  // 最終点が未追加なら追加します。
  if (distance(result[result.length - 1], points[points.length - 1]) > 1) {
    result.push({ ...points[points.length - 1] });
  }
  // 再サンプリング結果を返します。
  return result;
}

// 矢印頭だけを描きます。
function drawArrowHead(ctx, end, angle) {
  // 点線設定を解除します。
  ctx.setLineDash([]);
  // 矢印頭の長さを定義します。
  const headLength = 24;
  // 矢印頭を開始します。
  ctx.beginPath();
  // 矢印先端へ移動します。
  ctx.moveTo(end.x, end.y);
  // 矢印頭の片側へ進みます。
  ctx.lineTo(end.x - headLength * Math.cos(angle - Math.PI / 6), end.y - headLength * Math.sin(angle - Math.PI / 6));
  // 矢印頭の反対側へ進みます。
  ctx.lineTo(end.x - headLength * Math.cos(angle + Math.PI / 6), end.y - headLength * Math.sin(angle + Math.PI / 6));
  // 図形を閉じます。
  ctx.closePath();
  // 矢印頭を塗ります。
  ctx.fill();
}

// 直線矢印を描きます。
function drawArrow(ctx, start, end) {
  // 線の方向Xを計算します。
  const dx = end.x - start.x;
  // 線の方向Yを計算します。
  const dy = end.y - start.y;
  // 線の角度を計算します。
  const angle = Math.atan2(dy, dx);
  // 線本体を開始します。
  ctx.beginPath();
  // 開始点へ移動します。
  ctx.moveTo(start.x, start.y);
  // 終了点へ進みます。
  ctx.lineTo(end.x, end.y);
  // 線を描画します。
  ctx.stroke();
  // 矢印頭を描きます。
  drawArrowHead(ctx, end, angle);
}

// 曲線または直線のスクリーン移動を描き、終点にスクリーン記号を付けます。
function drawScreenPath(ctx, points) {
  // 点列が不足している場合は描画しません。
  if (!points || points.length < 2) {
    return;
  }
  // 移動軌道本体を滑らかに描きます。
  drawSmoothPath(ctx, points);
  // 終点を取得します。
  const end = points[points.length - 1];
  // 終点直前の点を取得します。
  const previous = points[Math.max(0, points.length - 2)];
  // 終端方向を計算します。
  const angle = Math.atan2(end.y - previous.y, end.x - previous.x);
  // 終端の横棒半分の長さを定義します。
  const cap = 24;
  // 横棒を開始します。
  ctx.beginPath();
  // 横棒の片側へ移動します。
  ctx.moveTo(end.x + Math.cos(angle + Math.PI / 2) * cap, end.y + Math.sin(angle + Math.PI / 2) * cap);
  // 横棒の反対側へ進みます。
  ctx.lineTo(end.x + Math.cos(angle - Math.PI / 2) * cap, end.y + Math.sin(angle - Math.PI / 2) * cap);
  // 横棒を描画します。
  ctx.stroke();
}

// 点と点の距離を返します。
function distance(a, b) {
  // ユークリッド距離を計算して返します。
  return Math.hypot(a.x - b.x, a.y - b.y);
}

// 点と線分の最短距離を返します。
function pointToSegmentDistance(point, start, end) {
  // 線分X方向の差を計算します。
  const dx = end.x - start.x;
  // 線分Y方向の差を計算します。
  const dy = end.y - start.y;
  // 線分長さの二乗を計算します。
  const lengthSquared = dx * dx + dy * dy;
  // 線分が点の場合は開始点との距離を返します。
  if (lengthSquared === 0) {
    return distance(point, start);
  }
  // 点を線分へ射影した比率を計算します。
  const rawT = ((point.x - start.x) * dx + (point.y - start.y) * dy) / lengthSquared;
  // 射影比率を0から1へ収めます。
  const t = Math.max(0, Math.min(1, rawT));
  // 射影点を計算します。
  const projection = { x: start.x + t * dx, y: start.y + t * dy };
  // 射影点までの距離を返します。
  return distance(point, projection);
}

// 指定位置にあるコーンを探します。
function findConeAt(point) {
  // 現在のSTEPを取得します。
  const step = getActiveStep();
  // STEPがない場合は対象なしで返します。
  if (!step) {
    // 対象なしを返します。
    return null;
  }
  // 最後に追加したコーンから逆順で確認します。
  return [...(step.cones ?? [])].reverse().find((cone) => Math.abs(point.x - cone.x) <= CONE_WIDTH * 0.75 && Math.abs(point.y - cone.y) <= CONE_HEIGHT * 0.65) ?? null;
}

// 指定位置のドラッグ対象を探します。
function findDraggableAt(point) {
  // 現在のSTEPを取得します。
  const step = getActiveStep();
  // STEPがない場合は対象なしで返します。
  if (!step) {
    return null;
  }
  // テキスト上の場合はテキストを返します。
  const textItem = findTextAt(point);
  // テキストが見つかった場合はドラッグ対象として返します。
  if (textItem) {
    // テキスト対象情報を返します。
    return { type: "text", id: textItem.id };
  }
  // 後に描いたボールから逆順で探します。
  const ball = [...getStepBalls(step)].reverse().find((item) => distance(point, item) <= getBallRadius() + 16 / Math.max(0.01, viewport.scale));
  // 後に描いた選手から逆順で探します。
  const player = [...step.players].reverse().find((item) => distance(point, item) <= getPlayerRadius() + 10);
  if (ball) {
    // タッチ用のボール判定範囲だけが選手を覆う場合は、見えている選手をつかめるようにします。
    if (player && distance(point, player) <= getPlayerRadius() && distance(point, ball) > getBallRadius()) {
      return { type: "player", id: player.id };
    }
    return { type: "ball", id: ball.id };
  }
  // 選手が見つかった場合は選手情報を返します。
  if (player) {
    return { type: "player", id: player.id };
  }
  // コーン上の場合はコーンを返します。
  const cone = findConeAt(point);
  // コーンが見つかった場合はコーン情報を返します。
  if (cone) {
    // コーン対象情報を返します。
    return { type: "cone", id: cone.id };
  }
  // 取込画像・動画上の場合は素材を返します。
  const mediaItem = findMediaAt(point);
  if (mediaItem) {
    return { type: "media", id: mediaItem.id };
  }
  // 対象がなければnullを返します。
  return null;
}

// 指定位置にある配置テキストを探します。
function findTextAt(point) {
  // 現在のSTEPを取得します。
  const step = getActiveStep();
  // STEPがない場合は対象なしで返します。
  if (!step) {
    // 対象なしを返します。
    return null;
  }
  // 最後に追加したテキストから逆順で確認します。
  return [...(step.texts ?? [])].reverse().find((textItem) => {
    // 回転後のテキスト矩形内かを返します。
    const bounds = getTextBounds(textItem);
    return pointInRotatedRect(point, textItem, bounds.width, bounds.height, 6);
  }) ?? null;
}

// 指定位置にある取込画像・動画を探します。
function findMediaAt(point) {
  const step = getActiveStep();
  if (!step) {
    return null;
  }
  return [...(step.media ?? [])].reverse().find((mediaItem) => pointInRotatedRect(
    point,
    mediaItem,
    Math.max(40, Number(mediaItem.width) || 260),
    Math.max(40, Number(mediaItem.height) || 160),
    6
  )) ?? null;
}

// 指定位置に近い戦術線を探します。
function findLineAt(point) {
  // 現在のSTEPを取得します。
  const step = getActiveStep();
  // STEPがない場合は対象なしで返します。
  if (!step) {
    return null;
  }
  // 後に描いた線から逆順で探します。
  return [...step.lines].reverse().find((line) => pointToPathDistance(point, line.points?.length >= 2 ? line.points : [line.start, line.end]) <= 22) ?? null;
}

// 点と折れ線の最短距離を返します。
function pointToPathDistance(point, points) {
  // 点列が不足している場合は無限大を返します。
  if (!points || points.length < 2) {
    return Number.POSITIVE_INFINITY;
  }
  // 最短距離を無限大で初期化します。
  let minimum = Number.POSITIVE_INFINITY;
  // 各線分との距離を確認します。
  for (let index = 1; index < points.length; index += 1) {
    // 現在の線分との距離を計算します。
    const current = pointToSegmentDistance(point, points[index - 1], points[index]);
    // 最短距離を更新します。
    minimum = Math.min(minimum, current);
  }
  // 求めた最短距離を返します。
  return minimum;
}

// 指定位置にいる選手を探します。
function findPlayerAt(point) {
  // 現在のSTEPを取得します。
  const step = getActiveStep();
  // STEPがない場合は対象なしで返します。
  if (!step) {
    return null;
  }
  // 描画済み動作の終点を優先し、同じ選手の次動作をその終点から続けられるようにします。
  const plannedPlayers = calculateStepEndState(step).players;
  const reversedPlayers = [...step.players].reverse();
  const plannedPlayer = reversedPlayers.find((player) => plannedPlayers[player.id] && distance(point, plannedPlayers[player.id]) <= getPlayerRadius() + 16);
  if (plannedPlayer) {
    return { ...plannedPlayer, ...plannedPlayers[plannedPlayer.id] };
  }
  // 元マーカーを押した場合も次動作はその選手の現在予定終点から開始します。
  const originalPlayer = reversedPlayers.find((player) => distance(point, player) <= getPlayerRadius() + 16) ?? null;
  return originalPlayer ? { ...originalPlayer, ...(plannedPlayers[originalPlayer.id] || {}) } : null;
}

// 指定位置に近い予定ボールを返します。複数時のパス対象選択に使います。
function findPlannedBallAt(point, step, ballPositions) {
  const balls = getStepBalls(step);
  const threshold = getBallRadius() + 20 / Math.max(0.01, viewport.scale);
  const planned = [...balls].reverse().find((ball) => ballPositions[ball.id] && distance(point, ballPositions[ball.id]) <= threshold);
  if (planned) {
    return { ...planned, ...ballPositions[planned.id] };
  }
  const original = [...balls].reverse().find((ball) => distance(point, ball) <= threshold);
  return original ? { ...original, ...(ballPositions[original.id] || {}) } : null;
}

// ドリブル開始選手に最も近い予定ボールを選び、離れている場合は主ボールへ戻します。
function findBallForDribble(step, player, ballPositions) {
  const balls = getStepBalls(step);
  const nearest = balls.map((ball) => ({ ball, point: ballPositions[ball.id] || ball }))
    .sort((left, right) => distance(player, left.point) - distance(player, right.point))[0];
  const associationDistance = getPlayerRadius() + getBallRadius() + 32;
  return nearest && distance(player, nearest.point) <= associationDistance ? nearest.ball : balls[0];
}

// 手動移動開始時に、その選手が持っている近接ボールだけを確定します。
function findCarriedBallIds(step, playerId) {
  const associationDistance = getPlayerRadius() + getBallRadius() + 32;
  return getStepBalls(step).filter((ball) => {
    // 隣り合う選手のボールを奪わないよう、ボールに最も近い選手へ関連付けます。
    const nearest = [...step.players].reverse().reduce((closest, player) =>
      !closest || distance(player, ball) < distance(closest, ball) ? player : closest, null);
    return nearest?.id === playerId && distance(nearest, ball) <= associationDistance;
  }).map((ball) => ball.id);
}

// 描画点列へ必要な間隔で点を追加します。
function appendDrawPoint(session, point) {
  // 点列がない場合は初期化します。
  session.points = session.points ?? [{ ...session.start }];
  // 最後に保存した点を取得します。
  const last = session.points[session.points.length - 1];
  // 一定距離以上動いた場合だけ点を追加します。
  if (distance(last, point) >= 7) {
    // 新しい点を追加します。
    session.points.push({ ...point });
  }
  // 現在点を更新します。
  session.current = point;
}

// 戦術線の点列を安全に取得します。
function getLinePoints(line) {
  // 曲線点列が2点以上ある場合は複製して返します。
  if (line.points?.length >= 2) {
    // 元データを変更しないように各点を複製します。
    return line.points.map((point) => ({ ...point }));
  }
  // 点列がない場合は開始点と終了点を返します。
  return [{ ...line.start }, { ...line.end }];
}

// 選手位置からドリブル中のボール表示位置を作ります。
function getBallPositionBesidePlayer(point) {
  // 選手の右上へ少しずらした位置を返します。
  const ballRadius = getBallRadius();
  return { x: point.x + ballRadius + 8, y: point.y - ballRadius - 4 };
}

// 2点を指定割合で補間します。
function interpolatePoint(start, end, progress) {
  // 0から1へ制限した割合を作ります。
  const ratio = Math.max(0, Math.min(1, progress));
  // XとYを線形補間して返します。
  return { x: start.x + (end.x - start.x) * ratio, y: start.y + (end.y - start.y) * ratio };
}

// 指定した動作グループ数まで適用したSTEP内の配置を計算します。
function calculateStepStateAfterGroups(step, completedGroupCount) {
  // 選手ごとの現在位置を保持します。
  const players = {};
  // STEP開始時の全選手位置を複製します。
  step.players.forEach((player) => {
    // 選手IDをキーにして位置を保存します。
    players[player.id] = { x: player.x, y: player.y };
  });
  // STEP開始時の全ボール位置をIDごとに複製します。
  const balls = {};
  getStepBalls(step).forEach((ball) => {
    balls[ball.id] = { x: ball.x, y: ball.y };
  });
  // 再生順ごとの動作グループを取得します。
  const groups = getOrderedActionGroups(step);
  // 適用するグループ数を有効範囲へ収めます。
  const safeCount = Math.max(0, Math.min(groups.length, Number(completedGroupCount) || 0));
  // 指定数までの動作グループを順番に適用します。
  groups.slice(0, safeCount).forEach((group) => {
    // 同じ順番内は描画順に最終位置を確定します。
    group.items.forEach(({ line }) => {
      // パスの場合はボールをパス終点へ移します。
      if (line.type === "pass") {
        // ボール位置をパス終点へ更新します。
        balls[getLineBallId(step, line)] = { ...line.end };
        // 次の線へ進みます。
        return;
      }
      // 選手に紐付かない移動線は配置計算から除外します。
      if (!line.playerId || !isMovementLineType(line.type)) {
        // 次の線へ進みます。
        return;
      }
      // 線の点列を取得します。
      const points = getLinePoints(line);
      // 線の終点を取得します。
      const end = points[points.length - 1];
      // 対象選手の最終位置を更新します。
      players[line.playerId] = { ...end };
      // ドリブルの場合はボールも選手終点へ追従させます。
      if (isDribbleLineType(line.type)) {
        // ボール位置を選手の右上へ更新します。
        balls[getLineBallId(step, line)] = getBallPositionBesidePlayer(end);
      }
    });
  });
  // 選手位置、全ボール位置、旧機能用の主ボール位置、動作グループを返します。
  const primaryBallId = getPrimaryBall(step).id;
  return { players, balls, ball: { ...balls[primaryBallId] }, groups };
}

// STEP内の再生順を適用した最終配置を計算します。
function calculateStepEndState(step) {
  // 再生順ごとの全動作グループを取得します。
  const groups = getOrderedActionGroups(step);
  // 全グループ適用後の配置を計算します。
  const finalState = calculateStepStateAfterGroups(step, groups.length);
  // 選手、全ボール、旧機能用の主ボール、再生対象有無を返します。
  return { players: finalState.players, balls: finalState.balls, ball: finalState.ball, hasAnimation: groups.length > 0 };
}

// 現在位置から戦術線へ自然につながる再生軌道を作ります。
function buildActionPath(currentPoint, line) {
  // 戦術線の点列を取得します。
  const linePoints = getLinePoints(line);
  // パスは現在のボール位置から線の終点まで直線移動させます。
  if (line.type === "pass") {
    // パス用の2点軌道を返します。
    return [{ ...currentPoint }, { ...line.end }];
  }
  // 現在位置を軌道の先頭へ追加します。
  const points = [{ ...currentPoint }];
  // 描画開始点が現在位置に近い場合は重複点を除いて追加します。
  if (distance(currentPoint, linePoints[0]) < 10) {
    // 先頭以外の点を追加します。
    points.push(...linePoints.slice(1));
  } else {
    // 離れている場合は描画開始点までの動きも含めます。
    points.push(...linePoints);
  }
  // 軌道点列を返します。
  return points;
}

// 再生表示用の選手位置Mapを複製します。
function clonePlayerPositionMap(players) {
  // 複製結果を初期化します。
  const copied = {};
  // 全選手位置を複製します。
  Object.entries(players).forEach(([playerId, point]) => {
    // 選手IDごとに位置を保存します。
    copied[playerId] = { ...point };
  });
  // 複製したMapを返します。
  return copied;
}

// Pointer押下を処理します。
function handlePointerDown(event) {
  // 2本目の指で操作を置き換えず、複数指の操作から編集を開かないようにします。
  if (event.pointerType === "touch" && !event.isPrimary) {
    if (dragSession) dragSession.textTapStart = null;
    event.preventDefault();
    return;
  }
  // preventDefaultで入力欄のフォーカスが残らないよう、コートへ操作を戻します。
  canvas.focus({ preventScroll: true });
  // 再生中は編集を止めます。
  if (playbackTimer) {
    return;
  }
  // 前回再生の終点表示を解除します。
  clearPlaybackPreview();
  // 既定のタッチ操作を止めます。
  event.preventDefault();
  // CanvasへPointerキャプチャを設定します。
  canvas.setPointerCapture(event.pointerId);
  // 操作ヒントを隠します。
  canvasHint.classList.add("hidden");
  // マーカー、線、文字、画像・動画を同じ座標で扱います。
  const rawPoint = pointerToCourt(event);
  // 選択ツールの場合を処理します。
  if (state.activeTool === "select") {
    // 選択中素材の変形ハンドルを優先して確認します。
    const transform = findCanvasItemTransformHandle(rawPoint);
    // 変形ハンドルでなければ位置にある対象を探します。
    const target = transform ? { ...selectedCanvasItem } : findDraggableAt(rawPoint);
    // 対象がある場合だけドラッグを開始します。
    if (target) {
      // Deleteの対象を保持し、選択枠を表示します。
      selectedCanvasItem = { ...target };
      // 現在の素材データを取得します。
      const canvasItem = getSelectedCanvasItem(target);
      // 選択したテキストのフォントを設定欄へ反映します。
      if (target.type === "text" && canvasItem) {
        state.activeLineColor = LINE_COLORS[canvasItem.color] ? canvasItem.color : "black";
        state.activeTextFont = normalizeTextFont(canvasItem.font);
        state.activeTextOutline = canvasItem.outline !== false;
        syncLineColorButtons();
        syncTextFontSelectors();
        syncTextOutlineButtons();
      }
      const itemSize = canvasItem ? getCanvasItemSize(target, canvasItem) : null;
      // ドラッグ前の状態を保存します。
      dragSession = {
        // 操作中Pointer IDを保存します。
        pointerId: event.pointerId,
        // 短い文字にハンドルの判定が重なっても、文字上のタップは編集できます。
        textTapStart: event.pointerType === "touch" && target.type === "text" && findTextAt(rawPoint)?.id === target.id
          && !transform
          ? { x: event.clientX, y: event.clientY } : null,
        // ドラッグ対象を保存します。
        target,
        // 途中で別のボールに近づいても持ち替えず、開始時の所持ボールだけを追従させます。
        carriedBallIds: target.type === "player" ? findCarriedBallIds(getActiveStep(), target.id) : [],
        // 変更前スナップショットを保存します。
        before: createSnapshot(),
        // 移動・拡大縮小・回転の種別を保存します。
        transform: transform || "move",
        // 変形開始時の素材状態を保存します。
        initial: canvasItem ? {
          x: canvasItem.x,
          y: canvasItem.y,
          width: itemSize.width,
          height: itemSize.height,
          scale: Number(canvasItem.scale) || 1,
          rotation: Number(canvasItem.rotation) || 0,
          pointerAngle: Math.atan2(rawPoint.y - canvasItem.y, rawPoint.x - canvasItem.x),
          pointerDistance: Math.max(1, distance(rawPoint, canvasItem))
        } : null,
        // 中心以外をつかんだ場合のPointer差分を保存します。
        offset: canvasItem ? { x: rawPoint.x - canvasItem.x, y: rawPoint.y - canvasItem.y } : { x: 0, y: 0 },
        // 移動有無を初期化します。
        moved: false
      };
      // 選手を押した直後から選択色が見えるよう再描画します。
      render();
    } else {
      // 戦術線は選択だけを行い、従来のドラッグ操作は変更しません。
      const line = findLineAt(rawPoint);
      selectedCanvasItem = line ? { type: "line", id: line.id } : null;
      render();
    }
    // 選択ツール処理を終了します。
    return;
  }
  // 既存のヒット判定の優先順位で、Deleteと共通の削除処理を呼び出します。
  if (state.activeTool === "erase") {
    const candidates = [["text", findTextAt], ["media", findMediaAt], ["cone", findConeAt], ["line", findLineAt]];
    for (const [type, find] of candidates) {
      const item = find(rawPoint);
      if (item) {
        deleteCanvasObject({ type, id: item.id });
        break;
      }
    }
    return;
  }
  // テキストツールの場合は押した場所へ文字を追加します。
  if (state.activeTool === "text") {
    // 入力を始める前にPointerを解放し、全画面内の入力欄を使います。
    if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
    const stepId = state.activeStepId;
    openCourtTextDialog("", (enteredText) => {
      if (state.activeStepId !== stepId) return;
      // 新しいテキストデータを仮作成します。
      const textItem = { id: makeId("text"), text: enteredText.trim(), x: rawPoint.x, y: rawPoint.y, color: state.activeLineColor, font: normalizeTextFont(state.activeTextFont), outline: state.activeTextOutline !== false, fontSize: TEXT_FONT_SIZE, scale: 1, rotation: 0 };
      // 入力中に画面サイズが変わっても、最初に押した位置を保ちます。
      commitMutation(() => getActiveStep().texts.push(textItem));
      // 追加したテキストを選択してすぐ変形できるようにします。
      selectedCanvasItem = { type: "text", id: textItem.id };
      setTool("select");
      // 追加結果を通知します。
      showToast("テキストを追加しました");
    });
    // テキストツール処理を終了します。
    return;
  }
  // 移動線、ドリブル線、スクリーン線では開始位置の選手を探します。
  const player = isMovementLineType(state.activeTool) ? findPlayerAt(rawPoint) : null;
  // 現在STEPを取得します。
  const drawingStep = getActiveStep();
  // 既存の描画順を反映した選手・ボール予定位置を取得します。
  const plannedState = (state.activeTool === "pass" || isDribbleLineType(state.activeTool)) ? calculateStepEndState(drawingStep) : null;
  // パスは押したボールを、ドリブルは開始選手に最も近いボールを対象にします。
  const selectedPassBall = state.activeTool === "pass" ? findPlannedBallAt(rawPoint, drawingStep, plannedState.balls) : null;
  const selectedBall = selectedPassBall
    || (isDribbleLineType(state.activeTool) && player ? findBallForDribble(drawingStep, player, plannedState.balls) : null)
    || (state.activeTool === "pass" ? getPrimaryBall(drawingStep) : null);
  const plannedBall = selectedBall ? plannedState.balls[selectedBall.id] || selectedBall : null;
  // 対象ボールに以前の動作があるか確認します。
  const hasPreviousBallAction = Boolean(selectedBall && drawingStep.lines.some((line) => isBallSequenceLineType(line.type) && getLineBallId(drawingStep, line) === selectedBall.id));
  // パスは必ず直前動作後のボール位置から開始し、それ以外は選手または押下位置を使います。
  const startPoint = player ? { x: player.x, y: player.y } : plannedBall ? { ...plannedBall } : rawPoint;
  // 描画ツールの場合は描画操作を開始します。
  drawSession = {
    // 操作中Pointer IDを保存します。
    pointerId: event.pointerId,
    // 線種を保存します。
    type: state.activeTool,
    // 開始点を保存します。
    start: startPoint,
    // 現在点を保存します。
    current: startPoint,
    // 曲線用の点列を初期化します。
    points: [{ ...startPoint }],
    // 開始位置にいる選手IDを保存します。
    playerId: player?.id ?? null,
    // 複数ボール時もパス・ドリブルの対象を一意に保持します。
    ballId: selectedBall?.id ?? null
  };
  // 選手に結び付かない移動線の場合は操作方法を案内します。
  if (isMovementLineType(state.activeTool) && !player) {
    // 再生には選手から描き始める必要があることを通知します。
    showToast("再生させる線は選手マーカーから描き始めます");
  }
  // 直前にドリブルやパスがある場合は、パス始点を自動連結したことを案内します。
  if (hasPreviousBallAction) {
    // 利用者へ自動連結を通知します。
    showToast(`ボール${selectedBall?.label || "1"}の直前動作後から自動でつなぎました`);
  }
  // プレビューを描画します。
  render();
}

// Canvasのダブルクリックで配置テキストを編集します。
function handleCanvasDoubleClick(event) {
  // 再生中は編集しません。
  if (playbackTimer) {
    // 処理を終了します。
    return;
  }
  // Canvas全体の座標を取得し、コート外の素材も編集可能にします。
  const point = pointerToCourt(event);
  // 動画上のダブルクリックは再生・停止を切り替えます。
  const mediaItem = findMediaAt(point);
  if (mediaItem?.type === "video") {
    selectedCanvasItem = { type: "media", id: mediaItem.id };
    toggleImportedVideo(mediaItem);
    render();
    return;
  }
  // 指定位置のテキストを探します。
  const textItem = findTextAt(point);
  // テキストがない場合は終了します。
  if (!textItem) {
    // 処理を終了します。
    return;
  }
  editCourtText(textItem);
}

// マウスとタッチで同じ入力・履歴処理を使います。
function editCourtText(textItem) {
  // 現在文字を全画面内の入力欄で編集します。
  openCourtTextDialog(textItem.text, (editedText) => {
    if (!getActiveStep().texts.includes(textItem)) return;
    // 履歴付きでテキスト内容を更新します。
    commitMutation(() => {
      // 新しい文字列を保存します。
      textItem.text = editedText.trim();
    });
    // 編集結果を通知します。
    showToast("テキストを変更しました");
  }, true);
}

// ブラウザー標準promptを使わず、全画面表示を保ったまま入力します。
const courtTextDialog = document.getElementById("courtTextDialog");
const courtTextInput = document.getElementById("courtTextInput");
let courtTextSubmit = null;
let courtTextComposing = false;
function openCourtTextDialog(value, apply, editing = false) {
  if (courtTextDialog.open) return;
  courtTextSubmit = apply;
  courtTextComposing = false;
  courtTextInput.value = value;
  document.getElementById("courtTextTitle").textContent = editing ? "テキストを編集" : "テキストを追加";
  courtTextDialog.showModal();
  courtTextInput.focus();
  courtTextInput.select();
}
courtTextInput.addEventListener("compositionstart", () => { courtTextComposing = true; });
courtTextInput.addEventListener("compositionend", () => { courtTextComposing = false; });
courtTextInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && (courtTextComposing || event.isComposing)) event.preventDefault();
});
courtTextDialog.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !courtTextComposing && !event.isComposing) {
    event.preventDefault();
    event.stopPropagation();
    courtTextDialog.close();
  }
});
document.getElementById("courtTextForm").addEventListener("submit", (event) => {
  event.preventDefault();
  if (courtTextComposing) return;
  const value = courtTextInput.value.trim();
  const apply = courtTextSubmit;
  courtTextSubmit = null;
  courtTextDialog.close();
  if (value) apply?.(value);
});
document.getElementById("cancelCourtTextButton").addEventListener("click", () => courtTextDialog.close());
courtTextDialog.addEventListener("close", () => {
  // 前回のcloseイベントが遅れて届いても、開き直した入力を破棄しません。
  if (!courtTextDialog.open) { courtTextSubmit = null; courtTextComposing = false; }
});

// Pointer移動を処理します。
function handlePointerMove(event) {
  // ドラッグ中か描画中でなければ終了します。
  if (!dragSession && !drawSession) {
    return;
  }
  // 既定のタッチ操作を止めます。
  event.preventDefault();
  // 現在位置をコート座標で取得します。
  const point = pointerToCourt(event);
  // ドラッグ中の場合を処理します。
  if (dragSession && dragSession.pointerId === event.pointerId) {
    // タッチの揺れでは位置や履歴を変えず、しきい値を超えた後だけドラッグします。
    if (dragSession.textTapStart && !dragSession.moved
      && Math.hypot(event.clientX - dragSession.textTapStart.x, event.clientY - dragSession.textTapStart.y) <= TEXT_TAP_SLOP) return;
    // 現在のSTEPを取得します。
    const step = getActiveStep();
    // 対象が選手の場合を処理します。
    if (dragSession.target.type === "player") {
      // 対象選手を探します。
      const player = step.players.find((item) => item.id === dragSession.target.id);
      // 選手が見つかった場合は位置を更新します。
      if (player) {
        const next = clampCanvasPoint(point);
        const dx = next.x - player.x;
        const dy = next.y - player.y;
        getStepBalls(step).forEach((ball) => {
          if (dragSession.carriedBallIds?.includes(ball.id)) {
            // 所持ボールは選手との相対位置を保ったまま移動します。
            ball.x += dx;
            ball.y += dy;
          }
        });
        // X位置を更新します。
        player.x = next.x;
        // Y位置を更新します。
        player.y = next.y;
      }
    }
    // テキストと画像・動画は、つかんだ位置からの差分を保って移動します。
    const item = getSelectedCanvasItem(dragSession.target);
    if (item) {
      const { transform, initial, offset, target } = dragSession;
      if (transform === "resize") {
        const minFactor = target.type === "text" ? 0.25 : 0.2;
        const factor = Math.max(minFactor, Math.min(5, distance(point, item) / initial.pointerDistance));
        if (target.type === "text") {
          item.scale = Math.max(0.25, Math.min(5, initial.scale * factor));
        } else {
          item.width = Math.max(40, initial.width * factor);
          item.height = Math.max(40, initial.height * factor);
        }
      } else if (transform === "rotate") {
        const angle = Math.atan2(point.y - item.y, point.x - item.x);
        item.rotation = initial.rotation + angle - initial.pointerAngle;
      } else {
        Object.assign(item, clampCanvasPoint({ x: point.x - offset.x, y: point.y - offset.y }));
      }
    }
    // 対象がコーンの場合を処理します。
    if (dragSession.target.type === "cone") {
      // 対象コーンを探します。
      const cone = step.cones.find((item) => item.id === dragSession.target.id);
      // コーンが見つかった場合は位置を更新します。
      if (cone) {
        const next = clampCanvasPoint(point);
        // X位置を更新します。
        cone.x = next.x;
        // Y位置を更新します。
        cone.y = next.y;
      }
    }
    // 対象がボールの場合を処理します。
    if (dragSession.target.type === "ball") {
      const next = clampCanvasPoint(point);
      const ball = getStepBalls(step).find((item) => item.id === dragSession.target.id);
      if (ball) {
        // 対象IDのボール位置だけを更新します。
        ball.x = next.x;
        ball.y = next.y;
        // 主ボールの旧形式参照も同じオブジェクトに同期します。
        step.ball = getPrimaryBall(step);
      }
    }
    // 移動済みとして記録します。
    dragSession.moved = true;
    // 再描画します。
    render();
  }
  // 描画中の場合を処理します。
  if (drawSession && drawSession.pointerId === event.pointerId) {
    const next = clampCanvasPoint(point);
    // 曲線対応ツールかどうかを判定します。
    const capturesPath = FREEHAND_LINE_TYPES.has(drawSession.type);
    // 曲線対応ツールでは軌跡点を追加します。
    if (capturesPath) {
      // 点列へ現在点を追加します。
      appendDrawPoint(drawSession, next);
    } else {
      // 直線ツールでは終点だけを更新します。
      drawSession.current = next;
      // 直線プレビュー用の点列を更新します。
      drawSession.points = [{ ...drawSession.start }, { ...next }];
    }
    // プレビューを再描画します。
    render();
  }
}

// Pointer終了を処理します。
function handlePointerUp(event) {
  let tappedText = null;
  // ドラッグ中の場合を処理します。
  if (dragSession && dragSession.pointerId === event.pointerId) {
    // 中断・ドラッグ・文字外のハンドル操作では編集を開きません。
    if (event.type === "pointerup" && dragSession.textTapStart && !dragSession.moved && !playbackTimer
      && Math.hypot(event.clientX - dragSession.textTapStart.x, event.clientY - dragSession.textTapStart.y) <= TEXT_TAP_SLOP) {
      tappedText = getActiveStep().texts.find((item) => item.id === dragSession.target.id);
    }
    // 実際に移動した場合だけ履歴へ保存します。
    if (dragSession.moved) {
      // 変更前状態を履歴へ追加します。
      pushUndo(dragSession.before);
      // 画面と自動保存を同期します。
      syncInterface();
    }
    // ドラッグ状態を解除します。
    dragSession = null;
    // 選択色を通常色へ戻すため再描画します。
    render();
  }
  // 描画中の場合を処理します。
  if (drawSession && drawSession.pointerId === event.pointerId) {
    const finalPoint = clampCanvasPoint(pointerToCourt(event));
    // フリーハンド系ツールの場合を処理します。
    if (FREEHAND_LINE_TYPES.has(drawSession.type)) {
      // 最後の現在点を軌跡点列へ補います。
      appendDrawPoint(drawSession, finalPoint);
    } else {
      // 直線系ツールでは開始点と終了点だけを保持します。
      drawSession.current = finalPoint;
      // 重複点を作らず直線用の2点へ固定します。
      drawSession.points = [{ ...drawSession.start }, { ...finalPoint }];
    }
    // 点列を軽量化します。
    const points = simplifyDrawPoints(drawSession.points);
    // 開始点と終了点の距離を計算します。
    const lineLength = pathLength(points);
    // 短すぎない場合だけ線を追加します。
    if (lineLength >= 18) {
      // 変更前状態を履歴へ保存します。
      pushUndo();
      // 現在のSTEPを取得します。
      const step = getActiveStep();
      // 新しい戦術線を追加します。
      step.lines.push({
        // 線IDを付けます。
        id: makeId("line"),
        // 線種を保存します。
        type: drawSession.type,
        // 開始点を保存します。
        start: { ...points[0] },
        // 終了点を保存します。
        end: { ...points[points.length - 1] },
        // 曲線点列を保存します。
        points,
        // 移動対象の選手IDを保存します。
        playerId: drawSession.playerId,
        // パス・ドリブルの対象ボールIDを保存します。
        ballId: drawSession.ballId,
        // 描画時に選択していた色を保存します。
        color: state.activeLineColor,
        // 初期再生順は追加後に線種と対象選手から自動設定します。
        playOrder: null
      });
      // 新しく追加した線へ初期再生順を割り当てます。
      assignDefaultPlayOrders(step, true);
    }
    // 描画状態を解除します。
    drawSession = null;
    // 画面と自動保存を同期します。
    syncInterface();
  }
  // Pointerキャプチャを安全に解除します。
  if (canvas.hasPointerCapture(event.pointerId)) {
    // Pointerキャプチャを解除します。
    canvas.releasePointerCapture(event.pointerId);
  }
  // iOSのキーボードを開けるよう、指を離したイベント内で同期的にフォーカスします。
  if (tappedText) editCourtText(tappedText);
}

// 描画点列から近すぎる点を除いて軽量化します。
function simplifyDrawPoints(points) {
  // 点列が少ない場合は複製して返します。
  if (!points || points.length <= 2) {
    return (points ?? []).map((point) => ({ ...point }));
  }
  // 最初の点を結果へ追加します。
  const result = [{ ...points[0] }];
  // 中間点を確認します。
  for (let index = 1; index < points.length - 1; index += 1) {
    // 前回採用した点を取得します。
    const previous = result[result.length - 1];
    // 現在点を取得します。
    const current = points[index];
    // 十分離れている点だけ採用します。
    if (distance(previous, current) >= 9) {
      // 点を結果へ追加します。
      result.push({ ...current });
    }
  }
  // 最終点を必ず追加します。
  result.push({ ...points[points.length - 1] });
  // 軽量化した点列を返します。
  return result;
}

// 点列全体の長さを返します。
function pathLength(points) {
  // 合計距離を初期化します。
  let total = 0;
  // 各線分の距離を加算します。
  for (let index = 1; index < (points?.length ?? 0); index += 1) {
    // 前後点の距離を加算します。
    total += distance(points[index - 1], points[index]);
  }
  // 合計距離を返します。
  return total;
}

// 通常表示と最大表示の色ボタンを同期します。
function syncLineColorButtons() {
  const safeColor = LINE_COLORS[state.activeLineColor] ? state.activeLineColor : "black";
  document.querySelectorAll("[data-line-color]").forEach((button) => {
    button.classList.toggle("active", button.dataset.lineColor === safeColor);
  });
}

// 新しく描く線・テキスト、または選択中テキストの色を切り替えます。
function setLineColor(colorName, applyToSelectedText = false) {
  // 未対応の色は黒へ戻します。
  const safeColor = LINE_COLORS[colorName] ? colorName : "black";
  const selectedText = applyToSelectedText && selectedCanvasItem?.type === "text" ? getSelectedCanvasItem() : null;
  const before = selectedText && selectedText.color !== safeColor ? createSnapshot() : null;
  // 選択色を状態へ保存します。
  state.activeLineColor = safeColor;
  if (before && selectedText) {
    pushUndo(before);
    selectedText.color = safeColor;
    syncInterface();
    return;
  }
  syncLineColorButtons();
  render();
  // 設定を自動保存します。
  autosave();
}

// 通常表示と最大表示のフォント選択欄を同期します。
function syncTextFontSelectors() {
  const safeFont = normalizeTextFont(state.activeTextFont);
  document.querySelectorAll("[data-text-font-select]").forEach((select) => {
    select.value = safeFont;
  });
}

// 新しく配置するテキスト、または選択中テキストのフォントを変更します。
function setTextFont(fontName) {
  const safeFont = normalizeTextFont(fontName);
  const selectedText = selectedCanvasItem?.type === "text" ? getSelectedCanvasItem() : null;
  const before = createSnapshot();
  state.activeTextFont = safeFont;
  if (selectedText && normalizeTextFont(selectedText.font) !== safeFont) {
    pushUndo(before);
    selectedText.font = safeFont;
    syncInterface();
    return;
  }
  syncTextFontSelectors();
  render();
  autosave();
}

// 通常表示と最大表示の文字縁取りボタンを同期します。
function syncTextOutlineButtons() {
  const outlineEnabled = state.activeTextOutline !== false;
  document.querySelectorAll("[data-text-outline]").forEach((button) => {
    const isActive = (button.dataset.textOutline === "true") === outlineEnabled;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
}

// 新しく配置するテキスト、または選択中テキストの縁取りを変更します。
function setTextOutline(outlineValue) {
  const outlineEnabled = outlineValue === true || outlineValue === "true";
  const selectedText = selectedCanvasItem?.type === "text" ? getSelectedCanvasItem() : null;
  const before = selectedText && (selectedText.outline !== false) !== outlineEnabled ? createSnapshot() : null;
  state.activeTextOutline = outlineEnabled;
  if (before && selectedText) {
    pushUndo(before);
    selectedText.outline = outlineEnabled;
    syncInterface();
    return;
  }
  syncTextOutlineButtons();
  render();
  autosave();
}

// 選手マーカーの表示サイズを切り替えます。
function setPlayerSize(sizeName) {
  // サイズ名を利用可能な値へ補正します。
  const safeSize = normalizePlayerSize(sizeName);
  // 選択サイズを状態へ保存します。
  state.playerSize = safeSize;
  // 全サイズボタンの選択状態を更新します。
  document.querySelectorAll("[data-player-size]").forEach((button) => {
    // 選択中のサイズだけactiveにします。
    button.classList.toggle("active", button.dataset.playerSize === safeSize);
  });
  // 選手サイズを即時反映するため再描画します。
  render();
  // 設定を自動保存します。
  autosave();
}

// ボールの表示サイズを切り替えます。
function setBallSize(sizeName) {
  const safeSize = normalizeBallSize(sizeName);
  state.ballSize = safeSize;
  document.querySelectorAll("[data-ball-size]").forEach((button) => {
    button.classList.toggle("active", button.dataset.ballSize === safeSize);
  });
  render();
  autosave();
}

// 再生ボタンの表示文字を一括更新します。
function updatePlayButtonLabels(label) {
  // 通常表示と最大表示を同じ短いアイコンへ更新します。
  const isStopping = label.includes("停止");
  const icon = isStopping ? "■" : "▶";
  const hint = isStopping ? "停止" : "再生";
  const playStepsButton = document.getElementById("playStepsButton");
  playStepsButton.textContent = icon;
  playStepsButton.setAttribute("aria-label", hint);
  playStepsButton.title = hint;
  focusPlayButton.textContent = icon;
  focusPlayButton.setAttribute("aria-label", hint);
  focusPlayButton.title = hint;
}

// 最大表示中のSTEP一覧の表示状態を同期します。再生ボタンは常時表示します。
function syncFocusVisibility() {
  focusPlayButton.classList.remove("hidden");
  focusStepDock?.classList.toggle("hidden", !state.focusShowSteps);
  focusStepsVisibilityButton.classList.toggle("active", state.focusShowSteps);
  focusStepsVisibilityButton.setAttribute("aria-pressed", String(state.focusShowSteps));
  const hint = state.focusShowSteps ? "STEP一覧を隠す" : "STEP一覧を表示";
  focusStepsVisibilityButton.setAttribute("aria-label", hint);
  focusStepsVisibilityButton.title = hint;
  // STEP数が多い場合も、操作対象の番号が見えるようにします。
  if (isFocusMode && state.focusShowSteps) {
    focusStepList.querySelector(".active")?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }
}

// 最大表示中のSTEP一覧を描画します。
function renderFocusStepList() {
  // 既存のボタンを消します。
  focusStepList.innerHTML = "";
  // 各STEPの簡易ボタンを作ります。
  state.steps.forEach((step, index) => {
    // STEPボタンを作ります。
    const button = document.createElement("button");
    // ボタン種別を設定します。
    button.type = "button";
    // 見た目のクラスを設定します。
    button.className = "focus-step-chip";
    // 選択中STEPを強調します。
    button.classList.toggle("active", step.id === state.activeStepId);
    // STEP番号を表示します。
    button.textContent = `${index + 1}`;
    // クリックでSTEPを切り替えます。
    button.addEventListener("click", () => selectStep(step.id));
    // 一覧へ追加します。
    focusStepList.appendChild(button);
  });
  // 現在の最大表示用表示状態を反映します。
  syncFocusVisibility();
}

// 最大表示中の編集ツールパネルを開閉します。
function setFocusEditorOpen(open) {
  // 開閉状態を保存します。
  isFocusEditorOpen = Boolean(open);
  // パネルの表示クラスを切り替えます。
  focusEditorPanel.classList.toggle("open", isFocusEditorOpen);
  // 開閉ボタンの見た目を切り替えます。
  focusEditorToggleButton.classList.toggle("open", isFocusEditorOpen);
  // 支援技術へ現在状態を伝えます。
  focusEditorToggleButton.setAttribute("aria-expanded", String(isFocusEditorOpen));
  // 開いている時は閉じる記号へ変更します。
  focusEditorToggleButton.textContent = isFocusEditorOpen ? "×" : "✎";
  // ボタンの説明を更新します。
  focusEditorToggleButton.title = isFocusEditorOpen ? "編集ツールを隠す" : "編集ツールを表示";
}

// 最大表示中の再生設定パネルを開閉します。
function setFocusPlaybackSettingsOpen(open) {
  isFocusPlaybackSettingsOpen = Boolean(open);
  focusPlaybackSettingsPanel?.classList.toggle("open", isFocusPlaybackSettingsOpen);
  focusPlaybackSettingsButton?.classList.toggle("active", isFocusPlaybackSettingsOpen);
  focusPlaybackSettingsButton?.setAttribute("aria-pressed", String(isFocusPlaybackSettingsOpen));
  const hint = isFocusPlaybackSettingsOpen ? "再生設定を隠す" : "再生設定を表示";
  focusPlaybackSettingsButton?.setAttribute("aria-label", hint);
  if (focusPlaybackSettingsButton) {
    focusPlaybackSettingsButton.title = hint;
  }
}

// 最大表示中の再生設定値を通常設定と同期します。
function syncFocusPlaybackSettings() {
  if (!focusPlaybackSettingsPanel) {
    return;
  }
  focusMovementSpeedRange.value = String(normalizeSpeed(state.movementSpeed));
  focusMovementSpeedValue.textContent = `${normalizeSpeed(state.movementSpeed).toFixed(2)}×`;
  focusPlaybackSpeedRange.value = String(normalizeSpeed(state.playbackSpeed));
  focusPlaybackSpeedValue.textContent = `${normalizeSpeed(state.playbackSpeed).toFixed(2)}×`;
  focusShowMovementLinesToggle.checked = state.showMovementLines;
  setFocusPlaybackSettingsOpen(isFocusPlaybackSettingsOpen);
}

// コートだけの最大表示を切り替えます。
function setFocusMode(enabled, useFullscreen = true) {
  // 最大表示状態を保存します。
  isFocusMode = Boolean(enabled);
  // 最大表示へ入る時も戻る時も編集パネルを一度閉じます。
  setFocusEditorOpen(false);
  // 再生設定も最大表示へ入るたび標準の非表示へ戻します。
  setFocusPlaybackSettingsOpen(false);
  // 画面全体へ最大表示クラスを切り替えます。
  document.body.classList.toggle("board-focus", isFocusMode);
  // 最大表示へ入る場合を処理します。
  if (isFocusMode) {
    // 最大表示へ入るたび、STEP一覧を標準の非表示へ戻します。
    state.focusShowSteps = false;
    const appleTouch = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform)); // iPadのデスクトップ用表示も含めて判定する。
    if (useFullscreen && !appleTouch) document.documentElement.requestFullscreen?.().catch(() => undefined); // iOSはWebView内に留まり、端末全画面への移動による表示とタッチ範囲のずれを避ける。
  } else if (document.fullscreenElement) {
    // 全画面表示中なら解除します。
    document.exitFullscreen?.().catch(() => undefined);
  }
  // 薄いアイコンを含めて表示状態を同期します。
  syncFocusVisibility();
  // レイアウト反映後にCanvasサイズを再計算します。
  window.setTimeout(resizeCanvas, 40);
}

// 既存の最大表示を利用し、Cで元のパネル・スクロール状態へ戻します。
function setCoachingMode(enabled) {
  if (Boolean(enabled) === isCoachingMode) return;
  cancelCanvasOperation();
  if (enabled) {
    coachingReturnView = {
      focus: isFocusMode, editor: isFocusEditorOpen,
      settings: isFocusPlaybackSettingsOpen, steps: state.focusShowSteps,
      scrollX: window.scrollX, scrollY: window.scrollY,
      activeElement: document.activeElement
    };
    isCoachingMode = true;
    document.body.classList.add("coaching-mode");
    // ブラウザー全画面を要求せず、Escを再生終了・操作取消に使えます。
    setFocusMode(true, false);
    canvas.focus({ preventScroll: true });
  } else {
    const previous = coachingReturnView;
    isCoachingMode = false;
    document.body.classList.remove("coaching-mode");
    setFocusMode(previous?.focus ?? false, false);
    state.focusShowSteps = previous?.steps ?? false;
    setFocusEditorOpen(previous?.editor ?? false);
    setFocusPlaybackSettingsOpen(previous?.settings ?? false);
    syncFocusVisibility();
    window.setTimeout(() => {
      resizeCanvas();
      window.scrollTo(previous?.scrollX ?? 0, previous?.scrollY ?? 0);
      previous?.activeElement?.focus({ preventScroll: true });
    }, 40);
    coachingReturnView = null;
  }
  showToast(isCoachingMode ? "コーチングモード · Cで編集画面へ · ?で操作一覧" : "元の表示へ戻りました");
}

// ツールを切り替えます。
function setTool(tool) {
  // 前回再生の終点表示を解除します。
  clearPlaybackPreview();
  // 選択ツールを状態へ保存します。
  state.activeTool = tool;
  // 選択ツール以外へ切り替えた場合は素材選択枠を解除します。
  if (tool !== "select") {
    selectedCanvasItem = null;
  }
  // 全ツールボタンを確認します。
  document.querySelectorAll("[data-tool]").forEach((button) => {
    // 選択ツールと一致するボタンだけactiveにします。
    button.classList.toggle("active", button.dataset.tool === tool);
  });
  // 状態表示を更新します。
  toolStatus.textContent = TOOL_LABELS[tool] ?? "描画ツール";
  // Canvasのカーソルを切り替えます。
  canvas.style.cursor = tool === "select" ? "grab" : tool === "erase" ? "not-allowed" : "crosshair";
}

// コート表示を切り替えます。
function changeCourtMode(mode) {
  // 前回再生の終点表示を解除します。
  clearPlaybackPreview();
  // 同じモードの場合は何もしません。
  if (state.courtMode === mode) {
    return;
  }
  // 変更前サイズを取得します。
  const oldSize = getCourtSize();
  // 履歴付きで切り替えます。
  commitMutation(() => {
    // 新しいモードを設定します。
    state.courtMode = mode;
    // 変更後サイズを取得します。
    const newSize = getCourtSize();
    // X方向の倍率を計算します。
    const scaleX = newSize.width / oldSize.width;
    // Y方向の倍率を計算します。
    const scaleY = newSize.height / oldSize.height;
    // 全STEPの座標を新しいサイズへ合わせます。
    state.steps.forEach((step) => {
      // 全選手位置を拡大縮小します。
      step.players.forEach((player) => {
        // X位置を変換します。
        player.x *= scaleX;
        // Y位置を変換します。
        player.y *= scaleY;
      });
      // 全ボール位置を変換します。
      getStepBalls(step).forEach((ball) => {
        ball.x *= scaleX;
        ball.y *= scaleY;
      });
      step.ball = getPrimaryBall(step);
      // 全コーン位置を拡大縮小します。
      step.cones.forEach((cone) => {
        // コーンX位置を変換します。
        cone.x *= scaleX;
        // コーンY位置を変換します。
        cone.y *= scaleY;
      });
      // 全戦術線を変換します。
      step.lines.forEach((line) => {
        // 開始点Xを変換します。
        line.start.x *= scaleX;
        // 開始点Yを変換します。
        line.start.y *= scaleY;
        // 終了点Xを変換します。
        line.end.x *= scaleX;
        // 終了点Yを変換します。
        line.end.y *= scaleY;
        // 曲線点列がある場合は全点を変換します。
        (line.points ?? []).forEach((point) => {
          // 曲線点Xを変換します。
          point.x *= scaleX;
          // 曲線点Yを変換します。
          point.y *= scaleY;
        });
      });
      // 全テキスト位置を新しいサイズへ合わせます。
      step.texts.forEach((textItem) => {
        // テキストX位置を変換します。
        textItem.x *= scaleX;
        // テキストY位置を変換します。
        textItem.y *= scaleY;
        // 文字サイズを小さい倍率へ合わせます。
        textItem.fontSize *= Math.min(scaleX, scaleY);
      });
      // 取込画像・動画の位置と大きさを新しいコート寸法へ合わせます。
      step.media.forEach((mediaItem) => {
        mediaItem.x *= scaleX;
        mediaItem.y *= scaleY;
        mediaItem.width *= scaleX;
        mediaItem.height *= scaleY;
      });
    });
  });
  // Canvasサイズを再計算します。
  resizeCanvas();
}

// 1つの座標を現在の縦横寸法に合わせて時計回りへ90度回転します。
function rotatePointClockwise(point, oldSize, rotatedPoints) {
  if (!point || typeof point !== "object" || rotatedPoints.has(point)) {
    return;
  }
  rotatedPoints.add(point);
  const previousX = Number(point.x || 0);
  const previousY = Number(point.y || 0);
  point.x = oldSize.height - previousY;
  point.y = previousX;
}

// 現在のコート方向に合わせて、新しく追加する要素の初期位置を返します。
function orientNewPointForCourt(point, baseSize = getBaseCourtSize()) {
  const rotation = normalizeCourtRotation(state.courtRotation);
  const x = Number(point.x || 0);
  const y = Number(point.y || 0);
  if (rotation === 90) {
    return { x: baseSize.height - y, y: x };
  }
  if (rotation === 180) {
    return { x: baseSize.width - x, y: baseSize.height - y };
  }
  if (rotation === 270) {
    return { x: y, y: baseSize.width - x };
  }
  if (rotation === 0) {
    return point;
  }
  return point;
}

// 画面表示やヒントへ使う4方向の名前を返します。
function getCourtDirectionLabel(rotation = state.courtRotation) {
  return {
    0: "上向き",
    90: "右向き",
    180: "下向き",
    270: "左向き"
  }[normalizeCourtRotation(rotation)];
}

// コートと全STEPの配置・動作を同じ向きへ時計回りに90度回転します。
function rotateCourtAndPlay() {
  // 再生途中の一時座標が混ざらないよう先に停止します。
  if (playbackTimer) {
    stopPlayback(false);
  }
  playbackVisual = null;
  framePlayback = null;
  drawSession = null;
  dragSession = null;
  selectedCanvasItem = null;
  const oldSize = getCourtSize();
  commitMutation(() => {
    // 上・右・下・左の順で次の方向へ進めます。
    state.courtRotation = (normalizeCourtRotation(state.courtRotation) + 90) % 360;
    // 同一座標オブジェクトが複数箇所から参照されていても1回だけ回転します。
    const rotatedPoints = new Set();
    state.steps.forEach((step) => {
      (step.players ?? []).forEach((player) => rotatePointClockwise(player, oldSize, rotatedPoints));
      getStepBalls(step).forEach((ball) => rotatePointClockwise(ball, oldSize, rotatedPoints));
      step.ball = getPrimaryBall(step);
      (step.cones ?? []).forEach((cone) => rotatePointClockwise(cone, oldSize, rotatedPoints));
      (step.lines ?? []).forEach((line) => {
        rotatePointClockwise(line.start, oldSize, rotatedPoints);
        rotatePointClockwise(line.end, oldSize, rotatedPoints);
        (line.points ?? []).forEach((point) => rotatePointClockwise(point, oldSize, rotatedPoints));
      });
      // 文字・画像・動画は位置だけを回転し、読みやすい表示角度は維持します。
      (step.texts ?? []).forEach((textItem) => rotatePointClockwise(textItem, oldSize, rotatedPoints));
      (step.media ?? []).forEach((mediaItem) => rotatePointClockwise(mediaItem, oldSize, rotatedPoints));
    });
  });
  // 90度・270度ではコートの縦横寸法が入れ替わるためCanvasも再計算します。
  resizeCanvas();
  showToast(`コートと全STEPを90度回転しました（${getCourtDirectionLabel()}）`);
}

// 新しいコーンの初期位置を返します。
function getDefaultConePosition(color) {
  // 回転前のコートサイズを取得し、標準方向の初期位置を作ります。
  const size = getBaseCourtSize();
  // 同じ色の現在数を取得します。
  const count = getActiveStep().cones.filter((cone) => cone.color === color).length;
  // 5列に折り返す列番号を計算します。
  const column = count % 5;
  // 行番号を計算します。
  const row = Math.floor(count / 5);
  // 赤と青で初期配置する左右位置を分けます。
  const baseX = color === "blue" ? size.width * 0.68 : size.width * 0.18;
  // 回転中のコートでも攻める方向へ揃え、コート内へ収めた初期位置を返します。
  const point = orientNewPointForCourt({ x: baseX + column * 48, y: size.height * 0.82 - row * 52 }, size);
  return clampPoint(point, Math.max(CONE_WIDTH, CONE_HEIGHT) / 2 + 4);
}

// 現在STEPへ赤または青のコーンを追加します。
function addCone(color) {
  // 前回再生の表示状態を解除します。
  clearPlaybackPreview();
  // 赤または青へ色を補正します。
  const safeColor = color === "blue" ? "blue" : "red";
  // 初期位置を取得します。
  const position = getDefaultConePosition(safeColor);
  // 履歴付きでコーンを追加します。
  commitMutation(() => {
    // 現在STEPへ新しいコーンを追加します。
    getActiveStep().cones.push({ id: makeId("cone"), color: safeColor, x: position.x, y: position.y });
  });
  // 追加結果を通知します。
  showToast(`${safeColor === "blue" ? "青" : "赤"}コーンを追加しました`);
}

// コーン数表示を現在STEPへ同期します。
function renderConeCounts() {
  // 現在STEPを取得します。
  const step = getActiveStep();
  // 赤コーン数を表示します。
  redConeCount.textContent = String(step?.cones?.filter((cone) => cone.color === "red").length ?? 0);
  // 青コーン数を表示します。
  blueConeCount.textContent = String(step?.cones?.filter((cone) => cone.color === "blue").length ?? 0);
}

// 選手番号に対応する安定したIDを作ります。
function getPlayerIdForNumber(side, number) {
  // オフェンスはo、ディフェンスはdを先頭へ付けます。
  return `${side === "offense" ? "o" : "d"}${number}`;
}

// 新しく追加する選手番号の初期位置を返します。
function getDefaultPlayerPosition(side, number) {
  // 回転前のコートサイズを取得し、標準方向の初期位置を作ります。
  const size = getBaseCourtSize();
  // 0番から18番を7列へ分けた列番号を計算します。
  const column = number % 7;
  // 0番から18番を7列へ分けた行番号を計算します。
  const row = Math.floor(number / 7);
  // 左右へ均等に配置するX比率を計算します。
  const xRatio = 0.08 + column * (0.84 / 6);
  // オフェンスとディフェンスで開始Y位置を分けます。
  const baseYRatio = side === "offense" ? 0.9 : 0.62;
  // 同じ側の番号を3段へ配置するY比率を計算します。
  const yRatio = baseYRatio - row * 0.08;
  // 回転中のコートでも攻める方向へ揃え、コート内へ収めた初期位置を返します。
  const point = orientNewPointForCourt({ x: size.width * xRatio, y: size.height * yRatio }, size);
  return clampPoint(point, getPlayerRadius() + 4);
}

// 現在STEPの選手番号を追加または削除します。
function togglePlayerNumber(side, number) {
  // 前回再生の終点表示を解除します。
  clearPlaybackPreview();
  // 現在STEPを取得します。
  const step = getActiveStep();
  // 対応する選手を探します。
  const existing = step.players.find((player) => player.side === side && String(player.label) === String(number));
  // 履歴付きで選手状態を変更します。
  commitMutation(() => {
    // 選手が存在する場合は削除します。
    if (existing) {
      // 対象選手以外を残します。
      step.players = step.players.filter((player) => player.id !== existing.id);
      // 削除した選手へ結び付く動作線も削除します。
      step.lines = step.lines.filter((line) => line.playerId !== existing.id);
      // 処理を終了します。
      return;
    }
    // 新しい選手の初期位置を計算します。
    const position = getDefaultPlayerPosition(side, number);
    // 現在STEPへ選手を追加します。
    step.players.push({ id: getPlayerIdForNumber(side, number), side, label: String(number), x: position.x, y: position.y });
  });
  // 変更内容を通知します。
  showToast(`${side === "offense" ? "オフェンス" : "ディフェンス"}${number}番を${existing ? "削除" : "追加"}しました`);
}

// 指定側の人数を1人ずつ簡単に増減します。
function adjustPlayerCount(side, change) {
  const players = getActiveStep().players.filter((player) => player.side === side);
  if (change > 0) {
    const usedNumbers = new Set(players.map((player) => String(player.label)));
    const preferredNumbers = [...Array.from({ length: 18 }, (_, index) => index + 1), 0];
    const nextNumber = preferredNumbers.find((number) => !usedNumbers.has(String(number)));
    if (nextNumber === undefined) {
      showToast("追加できる番号は0〜18です");
      return;
    }
    togglePlayerNumber(side, nextNumber);
    return;
  }
  if (players.length === 0) {
    showToast(`${side === "offense" ? "オフェンス" : "ディフェンス"}は0人です`);
    return;
  }
  const target = [...players].sort((a, b) => Number(b.label) - Number(a.label))[0];
  togglePlayerNumber(side, target.label);
}

// 新しいボールの初期位置を返します。
function getDefaultBallPosition(index) {
  const size = getBaseCourtSize();
  const column = index % 4;
  const row = Math.floor(index / 4);
  const point = orientNewPointForCourt({
    x: size.width * (0.48 + column * 0.055),
    y: size.height * (0.82 - row * 0.07)
  }, size);
  return clampPoint(point, getBallRadius() + 6);
}

// 現在STEPのボールを1個ずつ増減します。主ボールは互換性のため必ず残します。
function adjustBallCount(change, targetId = null) {
  clearPlaybackPreview();
  const step = getActiveStep();
  const balls = getStepBalls(step);
  if (change > 0) {
    if (balls.length >= 9) {
      showToast("ボールは最大9個まで追加できます");
      return;
    }
    const position = getDefaultBallPosition(balls.length);
    commitMutation(() => {
      const currentBalls = getStepBalls(step);
      currentBalls.push({
        id: makeId("ball"),
        label: String(currentBalls.length + 1),
        x: position.x,
        y: position.y
      });
      step.ball = currentBalls[0];
    });
    showToast(`ボール${getStepBalls(step).length}を追加しました`);
    return;
  }
  if (balls.length <= 1) {
    showToast("ボールは最低1個必要です");
    return;
  }
  const target = targetId ? balls.find((ball) => ball.id === targetId) : balls[balls.length - 1];
  if (!target) return;
  if (target.id === balls[0].id) {
    showToast("主ボールは削除できません");
    return;
  }
  commitMutation(() => {
    step.balls = getStepBalls(step).filter((ball) => ball.id !== target.id);
    // 削除ボールに結び付くパス・ドリブルだけを同時に削除します。
    step.lines = step.lines.filter((line) => !isBallSequenceLineType(line.type) || line.ballId !== target.id);
    step.ball = step.balls[0];
  });
  showToast(`ボール${target.label}を削除しました`);
}

// 全番号選択欄を必要な時だけ開閉します。
function setPlayerNumberDetailsVisible(visible) {
  playerNumberDetailsVisible = Boolean(visible);
  playerNumberDetails.classList.toggle("hidden", !playerNumberDetailsVisible);
  focusPlayerNumberDetails?.classList.toggle("hidden", !playerNumberDetailsVisible);
  const hint = playerNumberDetailsVisible ? "全番号を閉じる" : "全番号を表示";
  [playerNumberDetailsToggle, focusPlayerNumberDetailsToggle].forEach((toggle) => {
    if (!toggle) return;
    toggle.classList.toggle("active", playerNumberDetailsVisible);
    toggle.setAttribute("aria-expanded", String(playerNumberDetailsVisible));
    toggle.textContent = "123";
    toggle.setAttribute("aria-label", hint);
    toggle.title = hint;
  });
}

// オフェンスとディフェンスの0番から18番ボタンを描画します。
function renderPlayerNumberGrids() {
  // 現在STEPを取得します。
  const step = getActiveStep();
  // 側ごとの番号グリッドを処理します。
  [["offense", offenseNumberGrid], ["defense", defenseNumberGrid], ["offense", focusOffenseNumberGrid], ["defense", focusDefenseNumberGrid]].forEach(([side, grid]) => {
    if (!grid) return;
    // 既存ボタンを消します。
    grid.innerHTML = "";
    // 0番から18番までボタンを作ります。
    for (let number = 0; number <= 18; number += 1) {
      // 番号ボタンを作ります。
      const button = document.createElement("button");
      // ボタン種類を設定します。
      button.type = "button";
      // 共通クラスを設定します。
      button.className = "player-number-button";
      // 現在STEPに配置済みか確認します。
      const active = step.players.some((player) => player.side === side && String(player.label) === String(number));
      // 配置済み番号を強調します。
      button.classList.toggle("active", active);
      // 番号を表示します。
      button.textContent = String(number);
      // 操作内容を説明します。
      button.title = `${side === "offense" ? "オフェンス" : "ディフェンス"}${number}番を${active ? "削除" : "追加"}`;
      // クリックで番号を切り替えます。
      button.addEventListener("click", () => togglePlayerNumber(side, number));
      // グリッドへ追加します。
      grid.appendChild(button);
    }
  });
  // 通常表示する簡易人数へ現在STEPの人数を反映します。
  const offenseCount = String(step.players.filter((player) => player.side === "offense").length);
  const defenseCount = String(step.players.filter((player) => player.side === "defense").length);
  const currentBallCount = String(getStepBalls(step).length);
  offensePlayerCount.textContent = offenseCount;
  defensePlayerCount.textContent = defenseCount;
  if (ballCount) ballCount.textContent = currentBallCount;
  if (focusOffensePlayerCount) focusOffensePlayerCount.textContent = offenseCount;
  if (focusDefensePlayerCount) focusDefensePlayerCount.textContent = defenseCount;
  if (focusBallCount) focusBallCount.textContent = currentBallCount;
  // 全番号欄の開閉状態を維持します。
  setPlayerNumberDetailsVisible(playerNumberDetailsVisible);
}

// 動作線の種類を一覧表示用の短い名前へ変換します。
function getActionTypeLabel(type) {
  // 線種ごとの表示名を定義します。
  const labels = {
    // 選手移動の表示名です。
    move: "移動",
    // パスの表示名です。
    pass: "パス",
    // 曲線ドリブルの表示名です。
    dribbleFree: "ドリブル曲",
    // 直線ドリブルの表示名です。
    dribbleStraight: "ドリブル直",
    // 曲線スクリーンの表示名です。
    screenFree: "スクリーン曲",
    // 直線スクリーンの表示名です。
    screenStraight: "スクリーン直"
  };
  // 対応する表示名または線種名を返します。
  return labels[type] ?? type;
}

// 現在STEPの動作順設定一覧を描画します。
function renderActionOrderList() {
  // 一覧要素がない場合は処理しません。
  if (!actionOrderList) {
    // 処理を終了します。
    return;
  }
  // 現在STEPを取得します。
  const step = getActiveStep();
  // 既存の一覧を消します。
  actionOrderList.innerHTML = "";
  // 再生対象線を描画順付きで抽出します。
  const actions = (step?.lines ?? []).map((line, index) => ({ line, index })).filter(({ line }) => line.type === "pass" || (line.playerId && isMovementLineType(line.type)));
  // 初期化ボタンの有効状態を切り替えます。
  if (resetActionOrderButton) {
    // 再生対象がない場合は無効にします。
    resetActionOrderButton.disabled = actions.length === 0;
  }
  // 再生対象がない場合は案内を表示します。
  if (actions.length === 0) {
    // 空表示要素を作ります。
    const empty = document.createElement("p");
    // 見た目用クラスを設定します。
    empty.className = "action-order-empty";
    // 案内文を設定します。
    empty.textContent = "動作なし";
    // 一覧へ追加します。
    actionOrderList.appendChild(empty);
    // 最大表示側も空表示へ同期します。
    renderFocusActionOrderList([]);
    // 処理を終了します。
    return;
  }
  // 選択肢の最大値を動作数に応じて決めます。
  const maximumOrder = Math.max(9, actions.length + 2);
  // 各動作の設定行を作ります。
  actions.forEach(({ line, index }, actionIndex) => {
    // 1行分の要素を作ります。
    const row = document.createElement("div");
    // 見た目用クラスを設定します。
    row.className = "action-order-row";
    // 動作情報領域を作ります。
    const info = document.createElement("div");
    // 見た目用クラスを設定します。
    info.className = "action-order-info";
    // 線色を示す丸を作ります。
    const swatch = document.createElement("span");
    // 見た目用クラスを設定します。
    swatch.className = "action-order-swatch";
    // 線色を背景へ反映します。
    swatch.style.background = LINE_COLORS[line.color] ?? LINE_COLORS.black;
    // 動作名を表示する要素を作ります。
    const label = document.createElement("span");
    // 対象選手を探します。
    const player = line.playerId ? step.players.find((item) => item.id === line.playerId) : null;
    const actionBall = isBallSequenceLineType(line.type) ? getStepBalls(step).find((ball) => ball.id === getLineBallId(step, line)) : null;
    // 攻守を短い文字へ変換します。
    const sideLabel = player ? (player.side === "offense" ? "O" : "D") : "";
    // 対象名を作ります。
    const ballSuffix = getStepBalls(step).length > 1 && actionBall ? actionBall.label : "";
    const targetLabel = line.type === "pass"
      ? `ボール${ballSuffix}`
      : player
        ? `${sideLabel}${player.label}${isDribbleLineType(line.type) && ballSuffix ? `・ボール${ballSuffix}` : ""}`
        : "説明線";
    // 描画順、動作種別、対象を表示します。
    label.textContent = `${actionIndex + 1}. ${getActionTypeLabel(line.type)}・${targetLabel}`;
    // 省略表示された動作名もホバーまたはフォーカスで全文を確認できるようにします。
    label.title = label.textContent;
    row.title = label.textContent;
    // 情報領域へ色を追加します。
    info.appendChild(swatch);
    // 情報領域へ文字を追加します。
    info.appendChild(label);
    // 順番選択欄を作ります。
    const select = document.createElement("select");
    // 見た目用クラスを設定します。
    select.className = "action-order-select";
    // 読み上げ用の名前を設定します。
    select.setAttribute("aria-label", `${label.textContent}の再生順`);
    // 1から最大値まで選択肢を作ります。
    for (let order = 1; order <= maximumOrder; order += 1) {
      // 選択肢要素を作ります。
      const option = document.createElement("option");
      // 値を設定します。
      option.value = String(order);
      // 表示文字を設定します。
      option.textContent = String(order);
      // 選択欄へ追加します。
      select.appendChild(option);
    }
    // 現在の再生順を選択状態にします。
    select.value = String(normalizePlayOrder(line.playOrder, 1));
    // 変更時に線の再生順を更新します。
    select.addEventListener("change", () => {
      // 選択値を数値へ変換します。
      const nextOrder = normalizePlayOrder(select.value, 1);
      // 履歴付きで順番を更新します。
      commitMutation(() => {
        // 対象線を現在STEPから探します。
        const target = getActiveStep().lines.find((item) => item.id === line.id);
        // 対象がある場合だけ順番を更新します。
        if (target) {
          // 選択された順番を保存します。
          target.playOrder = nextOrder;
        }
      });
      // 同じ番号が同時再生になることを通知します。
      showToast(`再生順を${nextOrder}に変更しました。同じ番号の移動・スクリーンは同時に動きます`);
    });
    // 個別動作を削除するボタンを作ります。
    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "action-order-delete";
    deleteButton.textContent = "×";
    deleteButton.title = `${label.textContent}を削除`;
    deleteButton.setAttribute("aria-label", `${label.textContent}を削除`);
    deleteButton.addEventListener("click", () => deleteActionLine(line.id));
    // 行へ情報領域を追加します。
    row.appendChild(info);
    // 行へ順番選択欄を追加します。
    row.appendChild(select);
    // 行へ個別削除ボタンを追加します。
    row.appendChild(deleteButton);
    // 一覧へ行を追加します。
    actionOrderList.appendChild(row);
  });
  // 最大表示側へ同じ動作順を描画します。
  renderFocusActionOrderList(actions);
}

// 最大表示中の動作順一覧をコンパクトに描画します。
function renderFocusActionOrderList(actions) {
  if (!focusActionOrderList) {
    return;
  }
  focusActionOrderList.innerHTML = "";
  if (focusResetActionOrderButton) {
    focusResetActionOrderButton.disabled = actions.length === 0;
  }
  if (actions.length === 0) {
    const empty = document.createElement("p");
    empty.className = "action-order-empty";
    empty.textContent = "動作なし";
    focusActionOrderList.appendChild(empty);
    return;
  }
  const step = getActiveStep();
  const maximumOrder = Math.max(9, actions.length + 2);
  actions.forEach(({ line }, actionIndex) => {
    const row = document.createElement("div");
    row.className = "action-order-row";
    const player = line.playerId ? step.players.find((item) => item.id === line.playerId) : null;
    const sideLabel = player ? (player.side === "offense" ? "O" : "D") : "";
    const targetLabel = line.type === "pass" ? "ボール" : player ? `${sideLabel}${player.label}` : "線";
    const label = document.createElement("span");
    label.className = "action-order-focus-label";
    label.textContent = `${actionIndex + 1}. ${getActionTypeLabel(line.type)}・${targetLabel}`;
    label.title = label.textContent;
    row.title = label.textContent;
    const select = document.createElement("select");
    select.className = "action-order-select";
    select.setAttribute("aria-label", `${label.textContent}の再生順`);
    for (let order = 1; order <= maximumOrder; order += 1) {
      const option = document.createElement("option");
      option.value = String(order);
      option.textContent = String(order);
      select.appendChild(option);
    }
    select.value = String(normalizePlayOrder(line.playOrder, 1));
    select.addEventListener("change", () => {
      const nextOrder = normalizePlayOrder(select.value, 1);
      commitMutation(() => {
        const target = getActiveStep().lines.find((item) => item.id === line.id);
        if (target) {
          target.playOrder = nextOrder;
        }
      });
    });
    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "action-order-delete";
    deleteButton.textContent = "×";
    deleteButton.setAttribute("aria-label", `${label.textContent}を削除`);
    deleteButton.title = `${label.textContent}を削除`;
    deleteButton.addEventListener("click", () => deleteActionLine(line.id));
    row.append(label, select, deleteButton);
    focusActionOrderList.appendChild(row);
  });
}

// 動作順欄から指定した動作線だけを削除します。
function deleteActionLine(lineId) {
  clearPlaybackPreview();
  commitMutation(() => {
    const step = getActiveStep();
    step.lines = step.lines.filter((line) => line.id !== lineId);
  });
  showToast("動作を削除しました");
}

// 現在STEPの動作順を初期設定へ戻します。
function resetActionOrders() {
  // 現在STEPに再生対象がない場合は処理しません。
  if (!getActiveStep()?.lines?.some((line) => isAnimatedLineType(line.type))) {
    // 処理を終了します。
    return;
  }
  // 履歴付きで初期順番を再計算します。
  commitMutation(() => {
    // 現在STEPの全動作順を初期値へ戻します。
    assignDefaultPlayOrders(getActiveStep(), false);
  });
  // 結果を通知します。
  showToast("動作順を初期設定へ戻しました");
}

// STEP一覧を描画します。
function renderStepList() {
  // 既存のSTEPボタンを消します。
  stepList.innerHTML = "";
  // 各STEPのボタンを作ります。
  state.steps.forEach((step, index) => {
    // ボタン要素を作ります。
    const button = document.createElement("button");
    // ボタンの種類を設定します。
    button.type = "button";
    // ボタンのクラスを設定します。
    button.className = "step-chip";
    // 選択中STEPにはactiveを付けます。
    button.classList.toggle("active", step.id === state.activeStepId);
    // STEP番号を表示します。
    button.textContent = `STEP ${index + 1}`;
    // STEP選択処理を登録します。
    button.addEventListener("click", () => selectStep(step.id));
    // 一覧へ追加します。
    stepList.appendChild(button);
  });
  // STEPの位置に応じて前後移動ボタンを有効化します。
  syncStepMoveButtons();
}

// 現在STEPを前後へ移動するボタンの状態を更新します。
function syncStepMoveButtons() {
  const activeIndex = state.steps.findIndex((step) => step.id === state.activeStepId);
  const atStart = activeIndex <= 0;
  const atEnd = activeIndex < 0 || activeIndex >= state.steps.length - 1;
  ["moveStepBackwardButton", "focusMoveStepBackwardButton"].forEach((id) => {
    const button = document.getElementById(id);
    if (button) button.disabled = atStart;
  });
  ["moveStepForwardButton", "focusMoveStepForwardButton"].forEach((id) => {
    const button = document.getElementById(id);
    if (button) button.disabled = atEnd;
  });
}

// 指定STEPを選択します。
function selectStep(stepId) {
  // 再生中の場合は停止します。
  if (playbackTimer) {
    // 通知なしで再生を停止します。
    stopPlayback(false);
  }
  // コマ送り状態と再生表示を解除します。
  framePlayback = null;
  // 再生用表示位置を消します。
  playbackVisual = null;
  // 選択中STEPを更新します。
  state.activeStepId = stepId;
  // STEP切替時は素材選択枠を解除します。
  selectedCanvasItem = null;
  // 画面を同期します。
  syncInterface();
}

// 選択中STEPを一覧内で前後へ移動します。
function moveActiveStep(offset) {
  const currentIndex = state.steps.findIndex((step) => step.id === state.activeStepId);
  const nextIndex = currentIndex + Math.sign(offset);
  if (currentIndex < 0 || nextIndex < 0 || nextIndex >= state.steps.length) {
    return;
  }
  if (playbackTimer) stopPlayback(false);
  framePlayback = null;
  playbackVisual = null;
  commitMutation(() => {
    const [activeStep] = state.steps.splice(currentIndex, 1);
    state.steps.splice(nextIndex, 0, activeStep);
  });
  showToast(`STEPを${nextIndex + 1}番目へ移動しました`);
}

const duplicateStepDialog = document.getElementById("duplicateStepDialog");
let duplicateStepSourceId = null;

// 線やコーチングポイントがなければ、どの複製方法でも結果は同じです。
function requestStepDuplication() {
  if (duplicateStepDialog.open) return;
  if (playbackTimer) stopPlayback(false);
  const currentStep = getActiveStep();
  if (!currentStep.lines.length && !currentStep.note) {
    addStep();
    return;
  }
  const hasAnimation = getOrderedActionGroups(currentStep).length > 0;
  document.getElementById("duplicateStepBeforeButton").hidden = !hasAnimation;
  document.getElementById("duplicateStepAfterButton").textContent = hasAnimation ? "移動後の配置で複製" : "配置のみ複製";
  duplicateStepSourceId = currentStep.id;
  duplicateStepDialog.showModal();
}

function completeStepDuplication(mode) {
  const sourceId = duplicateStepSourceId;
  duplicateStepSourceId = null;
  duplicateStepDialog.close();
  if (sourceId && getActiveStep().id === sourceId) addStep(mode);
}

document.getElementById("duplicateStepBeforeButton").addEventListener("click", () => completeStepDuplication("before"));
document.getElementById("duplicateStepAfterButton").addEventListener("click", () => completeStepDuplication("after"));
document.getElementById("duplicateStepAllButton").addEventListener("click", () => completeStepDuplication("all"));
document.getElementById("cancelDuplicateStepButton").addEventListener("click", () => duplicateStepDialog.close());
duplicateStepDialog.addEventListener("close", () => {
  if (!duplicateStepDialog.open) duplicateStepSourceId = null;
});

// 配置のみ（移動前・移動後）またはSTEP全体を直後に複製します。
function addStep(mode = "after") {
  // 現在STEPを取得します。
  const currentStep = getActiveStep();
  // 描画順に全動作を適用した最終配置を計算します。
  const endState = mode === "after" ? calculateStepEndState(currentStep) : null;
  // 前回再生の表示状態を解除します。
  playbackVisual = null;
  // コマ送り位置も解除します。
  framePlayback = null;
  selectedCanvasItem = null;
  // 履歴付きでSTEPを追加します。
  commitMutation(() => {
    // 現在のSTEPを深く複製します。
    const duplicated = JSON.parse(JSON.stringify(currentStep));
    // 新しいSTEP IDを付けます。
    duplicated.id = makeId("step");
    // ラベルを更新します。
    duplicated.label = `STEP ${state.steps.length + 1}`;
    // 全選手の再生後位置を次STEPへ反映します。
    duplicated.players.forEach((player) => {
      // 対応する最終位置を取得します。
      const end = endState?.players[player.id];
      // 最終位置がある場合だけ更新します。
      if (end) {
        // 選手Xを更新します。
        player.x = end.x;
        // 選手Yを更新します。
        player.y = end.y;
      }
    });
    // 各ボールのパス・ドリブル後の最終位置を次STEPへ反映します。
    getStepBalls(duplicated).forEach((ball) => {
      const end = endState?.balls[ball.id];
      if (end) {
        ball.x = end.x;
        ball.y = end.y;
      }
    });
    duplicated.ball = getPrimaryBall(duplicated);
    if (mode !== "all") {
      duplicated.lines = [];
      duplicated.note = "";
    }
    // 現在STEPの直後の位置を取得します。
    const activeIndex = state.steps.findIndex((step) => step.id === state.activeStepId);
    // 複製STEPを現在STEPの次へ挿入します。
    state.steps.splice(activeIndex + 1, 0, duplicated);
    // 新しいSTEPを選択します。
    state.activeStepId = duplicated.id;
  });
  // 結果を通知します。
  if (mode === "all") showToast("STEPをすべて複製しました");
  else if (mode === "before") showToast("移動前の配置で次STEPを追加しました");
  else showToast(endState.hasAnimation ? "選手・ボールの動作後配置で次STEPを追加しました" : "現在の配置で次STEPを追加しました");
}

// 現在STEPを削除します。
function deleteStep() {
  // STEPが一つだけなら削除しません。
  if (state.steps.length <= 1) {
    showToast("STEPは最低1つ必要です");
    return;
  }
  if (playbackTimer || framePlayback || playbackVisual) stopPlayback(false);
  selectedCanvasItem = null;
  // 履歴付きでSTEPを削除します。
  commitMutation(() => {
    // 削除対象の位置を取得します。
    const activeIndex = state.steps.findIndex((step) => step.id === state.activeStepId);
    // 対象STEPを削除します。
    state.steps.splice(activeIndex, 1);
    // 隣接するSTEPを選択します。
    state.activeStepId = state.steps[Math.max(0, activeIndex - 1)].id;
  });
  // 結果を通知します。
  showToast("STEPを削除しました");
}

// 一つの動作グループを再生します。
async function animateActionGroup(group, step, playerPositions, ballState, runId) {
  // 同じ番号で同時に動かす選手移動とスクリーンを抽出します。
  const parallelPlayerActions = group.items.map(({ line }) => line).filter((line) => isMovementLineType(line.type) && !isDribbleLineType(line.type));
  // ボールを扱うパスとドリブルをボールIDごとの描画順へ分けます。
  const ballSequenceGroups = new Map();
  group.items.map(({ line }) => line).filter((line) => isBallSequenceLineType(line.type)).forEach((line) => {
    const ballId = getLineBallId(step, line);
    if (!ballSequenceGroups.has(ballId)) ballSequenceGroups.set(ballId, []);
    ballSequenceGroups.get(ballId).push(line);
  });
  // 選手動作とボール動作列を同時に開始します。
  await Promise.all([
    // 移動とスクリーンを同時再生します。
    animateParallelPlayerActions(parallelPlayerActions, step, playerPositions, ballState, runId),
    // 同じボールの動作順は守り、別ボールは同時再生できます。
    ...[...ballSequenceGroups.entries()].map(([ballId, lines]) => animateBallSequenceActions(lines, ballId, step, playerPositions, ballState, runId))
  ]);
}

// コマ送り状態を現在STEPの開始位置で初期化します。
function initializeFramePlayback() {
  // 現在STEPの配列位置を取得します。
  const stepIndex = Math.max(0, state.steps.findIndex((step) => step.id === state.activeStepId));
  // 現在STEPを取得します。
  const step = state.steps[stepIndex];
  // 開始配置を計算します。
  const startState = calculateStepStateAfterGroups(step, 0);
  // コマ送り位置を開始へ設定します。
  framePlayback = { stepIndex, completedGroups: 0 };
  // 開始配置を再生表示へ反映します。
  updatePlaybackVisual(step, startState.players, startState.balls);
  // 開始位置を描画します。
  render();
}

// 次の動作または次のSTEPへコマ送りします。
async function stepPlaybackForward() {
  // 再生中の場合は二重操作を防ぎます。
  if (playbackTimer) {
    // 処理を終了します。
    return;
  }
  // コマ送り状態がないかSTEPが異なる場合は開始位置へ初期化します。
  if (!framePlayback || state.steps[framePlayback.stepIndex]?.id !== state.activeStepId) {
    // 現在STEPの開始位置へ初期化します。
    initializeFramePlayback();
  }
  // 現在のSTEPを取得します。
  const step = state.steps[framePlayback.stepIndex];
  // 現在STEPの動作グループを取得します。
  const groups = getOrderedActionGroups(step);
  // 現在STEPの動作が完了している場合を処理します。
  if (framePlayback.completedGroups >= groups.length) {
    // 次のSTEPがない場合は案内します。
    if (framePlayback.stepIndex >= state.steps.length - 1) {
      // 最後まで到達したことを通知します。
      showToast("最後のSTEPまで進みました");
      // 処理を終了します。
      return;
    }
    // 次のSTEP番号へ進めます。
    framePlayback = { stepIndex: framePlayback.stepIndex + 1, completedGroups: 0 };
    // 次のSTEPを取得します。
    const nextStep = state.steps[framePlayback.stepIndex];
    // 次のSTEPを選択します。
    state.activeStepId = nextStep.id;
    // 次STEPの開始配置を計算します。
    const nextState = calculateStepStateAfterGroups(nextStep, 0);
    // 次STEPの開始配置を表示します。
    updatePlaybackVisual(nextStep, nextState.players, nextState.balls);
    // 画面を同期します。
    syncInterface(false);
    // STEP移動を通知します。
    showToast(`STEP ${framePlayback.stepIndex + 1}へ進みました`);
    // 処理を終了します。
    return;
  }
  // 現在まで完了した動作後の配置を計算します。
  const currentState = calculateStepStateAfterGroups(step, framePlayback.completedGroups);
  // 選手位置を複製します。
  const playerPositions = clonePlayerPositionMap(currentState.players);
  // ボール位置を保持します。
  const ballState = { positions: clonePlayerPositionMap(currentState.balls) };
  // 新しい再生番号を発行します。
  playbackRunId += 1;
  // 今回の再生番号を保持します。
  const runId = playbackRunId;
  // 再生中フラグを設定します。
  playbackTimer = runId;
  resetPlaybackClock();
  // 再生ボタン表示を停止へ変更します。
  updatePlayButtonLabels("■ 停止");
  // 現在配置を表示します。
  updatePlaybackVisual(step, playerPositions, ballState.positions);
  framePlayback.inProgress = true;
  // 次の一動作グループだけを再生します。
  await animateActionGroup(groups[framePlayback.completedGroups], step, playerPositions, ballState, runId);
  // 停止されず完了した場合を処理します。
  if (playbackTimer === runId) {
    // 完了動作数を一つ進めます。
    framePlayback.completedGroups += 1;
    framePlayback.inProgress = false;
    // 最終位置を表示したまま停止します。
    finishPlaybackAtEnd();
  }
}

// 一つ前の動作または前のSTEPへ戻します。
function stepPlaybackBackward() {
  // 再生中の場合は二重操作を防ぎます。
  if (playbackTimer) {
    // 処理を終了します。
    return;
  }
  // コマ送り状態がないかSTEPが異なる場合は開始位置へ初期化します。
  if (!framePlayback || state.steps[framePlayback.stepIndex]?.id !== state.activeStepId) {
    // 現在STEPの開始位置へ初期化します。
    initializeFramePlayback();
  }
  // 現在STEP内で一つ以上進んでいる場合を処理します。
  if (framePlayback.completedGroups > 0) {
    // 完了動作数を一つ戻します。
    framePlayback.completedGroups -= 1;
  } else if (framePlayback.stepIndex > 0) {
    // 前のSTEPへ移動します。
    framePlayback.stepIndex -= 1;
    // 前のSTEPを取得します。
    const previousStep = state.steps[framePlayback.stepIndex];
    // 前のSTEPの全動作完了位置へ設定します。
    framePlayback.completedGroups = getOrderedActionGroups(previousStep).length;
    // 前のSTEPを選択します。
    state.activeStepId = previousStep.id;
  } else {
    // 最初の位置であることを通知します。
    showToast("最初のSTEPの開始位置です");
    // 処理を終了します。
    return;
  }
  // 移動後のSTEPを取得します。
  const step = state.steps[framePlayback.stepIndex];
  // 対応する配置を計算します。
  const frameState = calculateStepStateAfterGroups(step, framePlayback.completedGroups);
  // 一つ前の配置を表示します。
  updatePlaybackVisual(step, frameState.players, frameState.balls);
  // 画面を同期します。
  syncInterface(false);
}

// 再生中・一時停止中も、現在の動作順を基準にコマ送りします。
function stepPlaybackByKeyboard(forward) {
  if (playbackTimer) {
    const position = framePlayback ? { ...framePlayback } : null;
    stopPlayback(false);
    if (position) {
      framePlayback = { stepIndex: position.stepIndex, completedGroups: position.completedGroups };
      // 動作の途中なら、進むキーは終点へ、戻るキーはその動作の開始配置へ移します。
      if (position.inProgress) {
        if (forward) framePlayback.completedGroups += 1;
        const step = state.steps[framePlayback.stepIndex];
        const frameState = calculateStepStateAfterGroups(step, framePlayback.completedGroups);
        updatePlaybackVisual(step, frameState.players, frameState.balls);
        syncInterface(false);
        return;
      }
    }
  }
  if (forward) stepPlaybackForward();
  else stepPlaybackBackward();
}

// 連続再生できるSTEPまたは動作があるか確認します。
function hasContinuousPlaybackContent() {
  // STEPが複数あれば配置の切り替わりを再生対象として扱います。
  if (state.steps.length > 1) {
    return true;
  }
  // 選手移動・スクリーン・ドリブル・パスのいずれかがあるか確認します。
  return state.steps.some((step) => step.lines.some((line) => line.type === "pass" || (isMovementLineType(line.type) && line.playerId)));
}

// STEPを順番に再生します。
async function playSteps() {
  // 既に再生中なら停止します。
  if (playbackTimer) {
    // 再生を停止します。
    stopPlayback();
    // 処理を終了します。
    return;
  }
  // コマ送り位置を解除して最初から連続再生します。
  framePlayback = null;
  // 前回再生の終点表示が残っている場合は開始位置へ戻します。
  if (playbackVisual) {
    // 前回の再生用表示位置を消します。
    playbackVisual = null;
    // 開始位置で再描画します。
    render();
  }
  // STEPが一つで再生対象もない場合は案内します。
  if (!hasContinuousPlaybackContent()) {
    // 再生条件を通知します。
    showToast("選手から動作線を描くか、ボールからパス線を描いてください");
    // 処理を終了します。
    return;
  }
  // 新しい再生番号を発行します。
  playbackRunId += 1;
  // 今回の再生番号を保持します。
  const runId = playbackRunId;
  // 再生中フラグとして番号を保存します。
  playbackTimer = runId;
  resetPlaybackClock();
  // 再生ボタン表示を変更します。
  updatePlayButtonLabels("■ 停止");
  // 全STEPを順番に再生します。
  for (let index = 0; index < state.steps.length; index += 1) {
    // 停止された場合はループを終了します。
    if (playbackTimer !== runId) {
      break;
    }
    // 再生対象STEPを取得します。
    const step = state.steps[index];
    // 対象STEPを選択します。
    state.activeStepId = step.id;
    // 画面を更新します。
    syncInterface(false);
    // STEP内の移動線に沿って選手を動かします。
    await animateStepAlongLines(step, runId);
    // 停止された場合は終了します。
    if (playbackTimer !== runId) {
      break;
    }
    // STEP間に短い間を入れます。
    await waitForPlayback(320, runId);
  }
  // 今回の再生が最後まで完了したか保持します。
  const completed = playbackTimer === runId;
  // 今回の再生が継続中なら終点で停止します。
  if (completed) {
    // 最終STEPを取得します。
    const finalStepIndex = state.steps.length - 1;
    // 最終STEPの全動作完了位置へコマ送り状態を合わせます。
    framePlayback = { stepIndex: finalStepIndex, completedGroups: getOrderedActionGroups(state.steps[finalStepIndex]).length };
    // 最終位置を表示したまま再生状態だけ解除します。
    finishPlaybackAtEnd();
  }
  // 動画保存側で完了状態を判断できるよう返します。
  return completed;
}

// STEP内の動作線を設定された順番で再生します。
async function animateStepAlongLines(step, runId) {
  // 再生順ごとの動作グループを取得します。
  const groups = getOrderedActionGroups(step);
  framePlayback = { stepIndex: state.steps.findIndex((item) => item.id === step.id), completedGroups: 0 };
  // 再生対象がない場合は短時間表示して終えます。
  if (groups.length === 0) {
    // 待機処理を返します。
    return waitForPlayback(720, runId);
  }
  // 選手ごとの現在位置を初期化します。
  const playerPositions = {};
  // STEP開始時の全選手位置を保存します。
  step.players.forEach((player) => {
    // 選手IDごとの位置を複製します。
    playerPositions[player.id] = { x: player.x, y: player.y };
  });
  // STEP開始時の全ボール位置をIDごとに保持します。
  const ballState = { positions: {} };
  getStepBalls(step).forEach((ball) => {
    ballState.positions[ball.id] = { x: ball.x, y: ball.y };
  });
  // 開始位置を再生表示へ反映します。
  updatePlaybackVisual(step, playerPositions, ballState.positions);
  // Canvasを再描画します。
  render();
  // 再生順の小さいグループから実行します。
  for (const [groupIndex, group] of groups.entries()) {
    // 停止された場合はループを終了します。
    if (playbackTimer !== runId) {
      // 再生処理を終了します。
      break;
    }
    // 現在の動作グループを再生します。
    framePlayback.inProgress = true;
    await animateActionGroup(group, step, playerPositions, ballState, runId);
    // 各順番の区切りを分かりやすくする短い間を入れます。
    if (playbackTimer === runId) {
      framePlayback.completedGroups = groupIndex + 1;
      framePlayback.inProgress = false;
      // 次の順番まで少し待ちます。
      await waitForPlayback(120, runId);
    }
  }
  // 停止されていない場合は最終位置を表示へ確定します。
  if (playbackTimer === runId) {
    // 最終選手位置とボール位置を保持します。
    updatePlaybackVisual(step, playerPositions, ballState.positions);
    // 最終状態を描画します。
    render();
  }
}

// 再生用の選手とボール位置を一括更新します。
function updatePlaybackVisual(step, playerPositions, ballPositions) {
  // 現在STEPの表示位置を深く複製して保存します。ballは旧内部参照用に主ボールも残します。
  const balls = clonePlayerPositionMap(ballPositions);
  const primaryBallId = getPrimaryBall(step).id;
  playbackVisual = { stepId: step.id, players: clonePlayerPositionMap(playerPositions), balls, ball: { ...(balls[primaryBallId] || {}) } };
}

// 同じ再生順の移動とスクリーンを同時に再生します。
async function animateParallelPlayerActions(lines, step, playerPositions, ballState, runId) {
  // 対象線がない場合は即時完了します。
  if (lines.length === 0) {
    // 処理を終了します。
    return;
  }
  // 各線のアニメーションを同時に開始して完了を待ちます。
  await Promise.all(lines.map(async (line) => {
    // 対象選手の現在位置を取得します。
    const currentPlayer = playerPositions[line.playerId];
    // 選手が存在しない場合は処理しません。
    if (!currentPlayer) {
      // この線の処理を終了します。
      return;
    }
    // 現在選手位置から描画線へつながる軌道を作ります。
    const path = buildActionPath(currentPlayer, line);
    // 軌道長に応じた選手移動時間を計算します。
    const duration = calculateActionDuration(line, path);
    // 選手を軌道に沿って移動させます。
    await animateSingleAction(path, duration, runId, (point) => {
      // 対象選手の現在位置を更新します。
      playerPositions[line.playerId] = { ...point };
      // 全選手とボールの最新位置を表示へ反映します。
      updatePlaybackVisual(step, playerPositions, ballState.positions);
    });
    // 停止されていない場合は終点を確定します。
    if (playbackTimer === runId) {
      // 軌道終点を取得します。
      const end = path[path.length - 1];
      // 選手最終位置を保存します。
      playerPositions[line.playerId] = { ...end };
      // 最新位置を表示へ反映します。
      updatePlaybackVisual(step, playerPositions, ballState.positions);
    }
  }));
}

// 同じSTEPのパスとドリブルを描画順に再生します。
async function animateBallSequenceActions(lines, ballId, step, playerPositions, ballState, runId) {
  // 描画順にボール動作を一つずつ処理します。
  for (const line of lines) {
    // 停止された場合は処理を終了します。
    if (playbackTimer !== runId) {
      // ループを終了します。
      break;
    }
    // パス線の場合を処理します。
    if (line.type === "pass") {
      // 現在のボール位置からパス終点への直線軌道を作ります。
      const path = buildActionPath(ballState.positions[ballId], line);
      // 軌道長に応じたパス時間を計算します。
      const duration = calculateActionDuration(line, path);
      // ボールを直線に沿って移動させます。
      await animateSingleAction(path, duration, runId, (point) => {
        // ボール位置を現在フレームへ更新します。
        ballState.positions[ballId] = { ...point };
        // 選手位置を保持したままボール表示を更新します。
        updatePlaybackVisual(step, playerPositions, ballState.positions);
      });
      // 停止されていない場合はパス終点を確定します。
      if (playbackTimer === runId) {
        // ボール最終位置を線の終点へ固定します。
        ballState.positions[ballId] = { ...line.end };
      }
    } else {
      // ドリブル対象選手の現在位置を取得します。
      const currentPlayer = playerPositions[line.playerId];
      // 対象選手が存在しない場合は次へ進みます。
      if (!currentPlayer) {
        // 次のボール動作へ進みます。
        continue;
      }
      // 現在選手位置から描画線へつながる軌道を作ります。
      const path = buildActionPath(currentPlayer, line);
      // 軌道長に応じたドリブル時間を計算します。
      const duration = calculateActionDuration(line, path);
      // ドリブル開始時のボール位置を保持します。
      const actionBallStart = { ...ballState.positions[ballId] };
      // 選手とボールを軌道に沿って移動させます。
      await animateSingleAction(path, duration, runId, (point, progress) => {
        // 対象選手の現在位置を更新します。
        playerPositions[line.playerId] = { ...point };
        // 選手横の目標ボール位置を計算します。
        const targetBall = getBallPositionBesidePlayer(point);
        // 開始位置から滑らかにボールをつなぎます。
        ballState.positions[ballId] = interpolatePoint(actionBallStart, targetBall, progress);
        // 全選手とボールの最新位置を表示へ反映します。
        updatePlaybackVisual(step, playerPositions, ballState.positions);
      });
      // 停止されていない場合は選手とボールの終点を確定します。
      if (playbackTimer === runId) {
        // 軌道終点を取得します。
        const end = path[path.length - 1];
        // 選手最終位置を保存します。
        playerPositions[line.playerId] = { ...end };
        // ボールを選手終点の右上へ配置します。
        ballState.positions[ballId] = getBallPositionBesidePlayer(end);
      }
    }
    // ボール動作の間に短い間を入れます。
    if (playbackTimer === runId) {
      // 次のボール動作まで少し待ちます。
      await waitForPlayback(100, runId);
    }
  }
}

// 1つの動作を指定軌道に沿ってアニメーションします。
function animateSingleAction(path, duration, runId, onFrame) {
  // アニメーション完了を待つPromiseを返します。
  return new Promise((resolve) => {
    let frameId = null;
    const finish = () => {
      window.cancelAnimationFrame(frameId);
      playbackCancellations.delete(finish);
      resolve();
    };
    playbackCancellations.add(finish);
    // 開始時刻を未設定で保持します。
    let startedAt = null;
    // 1フレーム分の処理を定義します。
    const frame = () => {
      // 再生が停止されていたら完了します。
      if (playbackTimer !== runId) {
        // Promiseを完了します。
        finish();
        // フレーム処理を終了します。
        return;
      }
      // 初回時刻を開始時刻として保存します。
      const now = getPlaybackTime();
      startedAt ??= now;
      if (playbackPausedAt !== null) {
        frameId = playbackFrame = window.requestAnimationFrame(frame);
        return;
      }
      // 0から1の進行度を計算します。
      const rawProgress = Math.min(1, (now - startedAt) / duration);
      // 動きが自然になるように緩急を付けます。
      const progress = easeInOut(rawProgress);
      // 軌道上の現在位置を取得します。
      const point = pointAlongPath(path, progress);
      // 呼び出し元へ現在位置と進行度を渡します。
      onFrame(point, progress);
      // Canvasを再描画します。
      render();
      // 最後まで進んだ場合は完了します。
      if (rawProgress >= 1) {
        // フレームIDを空にします。
        playbackFrame = null;
        // Promiseを完了します。
        finish();
        // 処理を終了します。
        return;
      }
      // 次のフレームを予約します。
      frameId = playbackFrame = window.requestAnimationFrame(frame);
    };
    // 最初のフレームを予約します。
    frameId = playbackFrame = window.requestAnimationFrame(frame);
  });
}

// 動作線の種類と距離から再生時間を計算します。
function calculateActionDuration(line, path) {
  // 軌道長を計算します。
  const length = pathLength(path);
  // 現在の移動速度を取得します。
  const speed = normalizeSpeed(state.movementSpeed);
  // パスは選手移動より速く再生します。
  if (line.type === "pass") {
    // パス時間を速度設定で調整して返します。
    return Math.max(220, Math.min(2600, Math.max(450, Math.min(1300, length * 1.7)) / speed));
  }
  // 選手移動時間を速度設定で調整して返します。
  return Math.max(350, Math.min(4800, Math.max(700, Math.min(2400, length * 3.2)) / speed));
}

// 点列上の指定進行度の座標を返します。
function pointAlongPath(points, progress) {
  // 点列が不足している場合は先頭点を返します。
  if (!points || points.length < 2) {
    return points?.[0] ?? { x: 0, y: 0 };
  }
  // 全体長を計算します。
  const total = pathLength(points);
  // 全体長がない場合は終点を返します。
  if (total <= 0) {
    return { ...points[points.length - 1] };
  }
  // 目標距離を計算します。
  const target = total * Math.max(0, Math.min(1, progress));
  // 累積距離を初期化します。
  let accumulated = 0;
  // 各線分を順番に確認します。
  for (let index = 1; index < points.length; index += 1) {
    // 線分開始点を取得します。
    const start = points[index - 1];
    // 線分終了点を取得します。
    const end = points[index];
    // 線分長を計算します。
    const segment = distance(start, end);
    // 目標距離がこの線分内なら補間します。
    if (accumulated + segment >= target) {
      // 線分内の進行率を計算します。
      const ratio = segment <= 0 ? 0 : (target - accumulated) / segment;
      // 補間した座標を返します。
      return { x: start.x + (end.x - start.x) * ratio, y: start.y + (end.y - start.y) * ratio };
    }
    // 累積距離を更新します。
    accumulated += segment;
  }
  // 誤差対策として最終点を返します。
  return { ...points[points.length - 1] };
}

// 再生の加減速カーブを返します。
function easeInOut(value) {
  // 前半は加速、後半は減速する三次曲線を返します。
  return value < 0.5 ? 4 * value ** 3 : 1 - (-2 * value + 2) ** 3 / 2;
}

// 再生状態を確認しながら指定時間待ちます。
function waitForPlayback(milliseconds, runId) {
  // 連続再生速度に応じた実待機時間を計算します。
  const adjustedMilliseconds = milliseconds / normalizeSpeed(state.playbackSpeed);
  // 待機完了を返すPromiseを作ります。
  return new Promise((resolve) => {
    // 一定間隔で再生状態を確認します。
    const startedAt = getPlaybackTime();
    // 確認処理を定義します。
    const check = () => {
      // 再生が停止されたら即座に完了します。
      if (playbackTimer !== runId) {
        resolve();
        return;
      }
      // 指定時間を超えたら完了します。
      if (playbackPausedAt === null && getPlaybackTime() - startedAt >= adjustedMilliseconds) {
        resolve();
        return;
      }
      // 次のフレームで再確認します。
      window.requestAnimationFrame(check);
    };
    // 待機確認を開始します。
    window.requestAnimationFrame(check);
  });
}

function resetPlaybackClock() {
  playbackPausedAt = null;
  playbackPausedDuration = 0;
}

function getPlaybackTime() {
  return (playbackPausedAt ?? performance.now()) - playbackPausedDuration;
}

function togglePlaybackPause() {
  if (!playbackTimer) {
    playSteps();
    return;
  }
  if (playbackPausedAt === null) {
    playbackPausedAt = performance.now();
    updatePlayButtonLabels("▶ 再生");
    showToast("一時停止 · Spaceで再開");
  } else {
    playbackPausedDuration += performance.now() - playbackPausedAt;
    playbackPausedAt = null;
    updatePlayButtonLabels("■ 停止");
  }
}

function cancelPlaybackAnimations() {
  playbackCancellations.forEach((cancel) => cancel());
  resetPlaybackClock();
}

// 再生終了時に最終位置を表示したまま停止します。
function finishPlaybackAtEnd() {
  cancelPlaybackAnimations();
  // 再生番号を更新して今回の処理を終了扱いにします。
  playbackRunId += 1;
  // 再生中フラグを空にします。
  playbackTimer = null;
  // アニメーションフレームが残っている場合は解除します。
  if (playbackFrame) {
    // 予約フレームを解除します。
    window.cancelAnimationFrame(playbackFrame);
  }
  // フレームIDを空にします。
  playbackFrame = null;
  // 再生ボタン表示を戻します。
  updatePlayButtonLabels("▶ 再生");
  // 最終位置を保持した状態で再描画します。
  render();
}

// 再生終了後の表示位置を解除します。
function clearPlaybackPreview() {
  // 再生中の場合は表示を変更しません。
  if (playbackTimer) {
    // 処理を終了します。
    return;
  }
  // コマ送り位置を解除します。
  framePlayback = null;
  // 終点表示がない場合はここで終了します。
  if (!playbackVisual) {
    // 処理を終了します。
    return;
  }
  // 再生用表示位置を消します。
  playbackVisual = null;
  // 保存されている開始位置で再描画します。
  render();
}

// STEP再生を停止します。
function stopPlayback(showMessage = true) {
  cancelPlaybackAnimations();
  // 再生番号を更新して進行中処理を無効化します。
  playbackRunId += 1;
  // 再生中フラグを空にします。
  playbackTimer = null;
  // アニメーションフレームがある場合は解除します。
  if (playbackFrame) {
    // 予約フレームを解除します。
    window.cancelAnimationFrame(playbackFrame);
  }
  // フレームIDを空にします。
  playbackFrame = null;
  // 再生用表示位置を消します。
  playbackVisual = null;
  // コマ送り位置を解除します。
  framePlayback = null;
  // 再生ボタン表示を戻します。
  updatePlayButtonLabels("▶ 再生");
  // 通常の保存位置で再描画します。
  render();
  // 手動停止時だけ通知します。
  if (showMessage) {
    // 停止結果を通知します。
    showToast("再生を停止しました");
  }
}

// 現在STEPの線をすべて消します。
function clearLines() {
  // 線がない場合は終了します。
  if (getActiveStep().lines.length === 0) {
    return;
  }
  // 履歴付きですべての線を消します。
  commitMutation(() => {
    // 線配列を空にします。
    getActiveStep().lines = [];
  });
  // 結果を通知します。
  showToast("現在STEPの線を消しました");
}

// 初期化で選べる配置は、作戦名やフォルダ情報を含まない1つのSTEPです。
const layoutDialog = document.getElementById("layoutDialog");
const layoutList = document.getElementById("layoutList");
const layoutNameDialog = document.getElementById("layoutNameDialog");
const layoutName = document.getElementById("layoutName");
const layoutStatus = document.getElementById("layoutStatus");
const layoutNameStatus = document.getElementById("layoutNameStatus");
const addLayoutButton = document.getElementById("addLayoutButton");
const applyLayoutButton = document.getElementById("applyLayoutButton");
const standardLayoutName = "標準配置";
let layoutRequest = 0;
let layoutSaving = false;

function layoutSnapshot(source) {
  const step = source.steps.find(item => item.id === source.activeStepId);
  if (!step || !Array.isArray(step.players) || !Array.isArray(step.balls) || !step.balls.length) {
    throw new Error("初期配置のデータを確認してください。");
  }
  return {
    schemaVersion: source.schemaVersion, courtMode: source.courtMode, courtRotation: source.courtRotation,
    playerSize: source.playerSize, ballSize: source.ballSize, showMovementLines: source.showMovementLines,
    movementSpeed: source.movementSpeed, playbackSpeed: source.playbackSpeed,
    activeLineColor: source.activeLineColor, activeTextFont: source.activeTextFont, activeTextOutline: source.activeTextOutline,
    steps: [{ ...step, label: "STEP 1" }], activeStepId: step.id
  };
}

function applyLayout(source) {
  const fresh = { ...createInitialState(), schemaVersion: SCHEMA_VERSION };
  if (source) Object.assign(fresh, layoutSnapshot(source));
  applySnapshot(fresh);
  setTool("select");
  resizeCanvas();
}

function layoutMessage(element, message, error = false) {
  element.textContent = message;
  element.classList.toggle("error", error);
}

function appendLayoutChoice(id, title, selected) {
  const label = document.createElement("label");
  const radio = document.createElement("input");
  radio.type = "radio";
  radio.name = "layout";
  radio.value = id;
  radio.checked = selected;
  label.append(radio, document.createTextNode(title));
  layoutList.appendChild(label);
}

// アカウント別に一覧と開いた配置を保持します。通常の作戦とは別のキーを使います。
const refreshLayoutsButton = document.getElementById("refreshLayoutsButton");
const editLayoutButton = document.getElementById("editLayoutButton");
const deleteLayoutButton = document.getElementById("deleteLayoutButton");
const deleteLayoutDialog = document.getElementById("deleteLayoutDialog");
const confirmDeleteLayoutButton = document.getElementById("confirmDeleteLayoutButton");
const cancelDeleteLayoutButton = document.getElementById("cancelDeleteLayoutButton");
let layoutCache = null;
let deletingLayout = null;

function oneDriveAccountKey() {
  const storage = window.OneDriveStorage;
  if (!storage?.isConnected()) return "";
  const status = storage.status();
  return status.accountId || status.username?.toLowerCase() || "";
}

function layoutAccountKey() {
  const account = oneDriveAccountKey();
  return account ? `canvas-layouts:${account}` : "";
}

function currentLayoutCache() {
  const key = layoutAccountKey();
  if (layoutCache?.key !== key) {
    layoutCache = key ? { key, items: null, pending: null } : null;
  }
  return layoutCache;
}

async function readLayoutCache(key) {
  const db = await openLibraryCacheDatabase();
  try {
    return await new Promise((resolve, reject) => {
      const request = db.transaction(LIBRARY_CACHE_STORE_NAME).objectStore(LIBRARY_CACHE_STORE_NAME).get(key);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  } finally {
    db.close();
  }
}

async function storeLayouts(cache, items) {
  cache.items = items;
  try {
    const db = await openLibraryCacheDatabase();
    try {
      await new Promise((resolve, reject) => {
        const tx = db.transaction(LIBRARY_CACHE_STORE_NAME, "readwrite");
        tx.oncomplete = resolve;
        tx.onabort = () => reject(tx.error);
        tx.objectStore(LIBRARY_CACHE_STORE_NAME).put(cache.items, cache.key);
      });
    } finally {
      db.close();
    }
  } catch (error) {
    // 端末の保存容量が足りない場合も、今回開いた一覧はメモリ上で利用できます。
    console.warn("初期配置の端末キャッシュを保存できませんでした。", error);
  }
}

async function loadLayouts(cache, refresh) {
  if (cache.pending) return cache.pending;
  if (!refresh && cache.items) return cache.items;
  cache.pending = (async () => {
    if (!refresh) {
      const stored = await readLayoutCache(cache.key).catch(() => null);
      if (Array.isArray(stored)) return (cache.items = stored);
    }
    if (cache !== currentLayoutCache()) return [];
    const items = await window.OneDriveStorage.listInitialLayouts();
    if (cache !== currentLayoutCache()) return [];
    // 更新時は変更のない配置本体だけを再利用します。
    for (const item of items) {
      const previous = cache.items?.find(old => old.id === item.id);
      if (item.eTag && item.eTag === previous?.eTag && previous.snapshot) item.snapshot = previous.snapshot;
    }
    await storeLayouts(cache, items);
    return items;
  })();
  try {
    return await cache.pending;
  } finally {
    cache.pending = null;
  }
}

function selectedLayout() {
  const id = layoutList.querySelector(":checked")?.value;
  return id ? currentLayoutCache()?.items?.find(item => item.id === id) : null;
}

function syncLayoutActions(busy = false) {
  const connected = Boolean(currentLayoutCache());
  for (const radio of layoutList.querySelectorAll("input")) radio.disabled = busy;
  refreshLayoutsButton.disabled = addLayoutButton.disabled = busy || !connected;
  applyLayoutButton.disabled = busy;
  editLayoutButton.disabled = deleteLayoutButton.disabled = busy;
  document.getElementById("layoutActions").hidden = !selectedLayout();
}

function renderLayouts(selectedId = "") {
  const items = currentLayoutCache()?.items || [];
  layoutList.replaceChildren();
  appendLayoutChoice("", `${standardLayoutName}（ハーフ・攻撃5人）`, !items.some(item => item.id === selectedId));
  for (const item of items) appendLayoutChoice(item.id, item.name, item.id === selectedId);
  syncLayoutActions();
  if (selectedId) layoutList.querySelector(":checked")?.scrollIntoView({ block: "nearest" });
}

async function showLayouts(refresh = false, selectedId = "", message = "") {
  const request = ++layoutRequest;
  const cache = currentLayoutCache();
  renderLayouts(selectedId);
  if (!cache) {
    layoutMessage(layoutStatus, "登録済みの配置を使うには、雲アイコンからOneDriveに接続してください。");
    return;
  }
  const loading = refresh || !cache.items;
  if (loading) {
    syncLayoutActions(true);
    layoutMessage(layoutStatus, refresh ? "OneDriveから更新中…" : "初期配置を読み込み中…");
  }
  try {
    await loadLayouts(cache, refresh);
    if (request !== layoutRequest || !layoutDialog.open || cache !== currentLayoutCache()) return;
    if (loading) renderLayouts(selectedId);
    layoutMessage(layoutStatus, message || (refresh ? "OneDriveの最新の一覧に更新しました。" : "他の端末で変更した配置は、右上の更新ボタンで反映できます。"));
  } catch {
    if (request !== layoutRequest || !layoutDialog.open) return;
    syncLayoutActions();
    layoutMessage(layoutStatus, "一覧を更新できませんでした。接続を確認し、右上の更新ボタンで再度お試しください。", true);
  }
}

function resetBoard(saved = null) {
  if (layoutDraft || layoutDialog.open) return;
  if (playSaveInProgress || activeVideoRecorder) return showToast("保存・録画が終わってから初期化してください");
  if (playbackTimer || framePlayback || playbackVisual) stopPlayback(false);
  layoutDialog.showModal();
  showLayouts(false, saved?.id, saved ? `「${saved.name}」をOneDriveに保存しました。` : "");
}

layoutList.addEventListener("change", () => {
  syncLayoutActions();
  layoutMessage(layoutStatus, selectedLayout() ? "選んだ初期配置を編集・削除できます。" : "標準配置は編集・削除できません。");
});
refreshLayoutsButton.addEventListener("click", () => showLayouts(true, selectedLayout()?.id));
document.getElementById("closeLayoutButton").addEventListener("click", () => layoutDialog.close());

async function openSelectedLayout(editing) {
  if (applyLayoutButton.disabled) return;
  const request = ++layoutRequest;
  const cache = currentLayoutCache();
  const item = selectedLayout();
  if (!item && (editing || layoutList.querySelector(":checked")?.value)) return;
  syncLayoutActions(true);
  try {
    if (item && !item.snapshot) {
      layoutMessage(layoutStatus, "初期配置を読み込み中…");
      const snapshot = await window.OneDriveStorage.loadInitialLayout(item.id);
      if (cache !== currentLayoutCache() || request !== layoutRequest) return;
      item.snapshot = layoutSnapshot(snapshot);
      await storeLayouts(cache, cache.items);
    }
    if (request !== layoutRequest || !layoutDialog.open || cache !== currentLayoutCache()) return;
    if (editing) {
      beginLayoutEdit(item);
      return;
    }
    const before = createSnapshot();
    try {
      applyLayout(item?.snapshot);
    } catch (error) {
      applySnapshot(before);
      resizeCanvas();
      throw error;
    }
    pushUndo(before);
    layoutDialog.close();
    showToast(`「${item?.name || standardLayoutName}」で初期化しました`);
  } catch {
    if (request !== layoutRequest) return;
    layoutMessage(layoutStatus, "初期配置を読み込めませんでした。元の作戦はそのままです。右上の更新ボタンで一覧を更新してください。", true);
    syncLayoutActions();
  }
}

document.getElementById("layoutForm").addEventListener("submit", event => {
  event.preventDefault();
  openSelectedLayout(false);
});
editLayoutButton.addEventListener("click", () => openSelectedLayout(true));
addLayoutButton.addEventListener("click", () => beginLayoutEdit());

// 編集中の変更は元の作戦と保存済みの配置のどちらにも直接書き込みません。
function beginLayoutEdit(existing = null) {
  const cache = currentLayoutCache();
  if (layoutDraft || !cache) return;
  const original = createSnapshot();
  layoutDraft = { original, undoStack, redoStack, tool: state.activeTool, cache, existing };
  undoStack = [];
  redoStack = [];
  layoutName.value = existing?.name || "";
  document.getElementById("layoutEditorTitle").textContent = existing ? `「${existing.name}」を編集中` : "初期配置を作成中";
  document.getElementById("nameLayoutButton").textContent = existing ? "変更を保存" : "名前を付けて保存";
  document.getElementById("layoutNameTitle").textContent = existing ? "初期配置を更新" : "初期配置を保存";
  document.getElementById("saveLayoutButton").textContent = existing ? "上書き保存" : "保存する";
  document.body.classList.add("editing-layout");
  try {
    applyLayout(existing?.snapshot || original);
  } catch (error) {
    finishLayoutEdit();
    throw error;
  }
  layoutDialog.close();
  canvasHint.classList.add("hidden");
}

deleteLayoutButton.addEventListener("click", () => {
  const item = selectedLayout();
  if (!item) return;
  deletingLayout = { item, cache: currentLayoutCache() };
  document.getElementById("deleteLayoutMessage").textContent = `「${item.name}」をOneDriveから削除しますか？`;
  layoutMessage(document.getElementById("deleteLayoutStatus"), "");
  deleteLayoutDialog.showModal();
});
cancelDeleteLayoutButton.addEventListener("click", () => deleteLayoutDialog.close());
deleteLayoutDialog.addEventListener("cancel", event => {
  if (confirmDeleteLayoutButton.disabled) event.preventDefault();
});
confirmDeleteLayoutButton.addEventListener("click", async () => {
  if (!deletingLayout || confirmDeleteLayoutButton.disabled) return;
  const { item, cache } = deletingLayout;
  const status = document.getElementById("deleteLayoutStatus");
  confirmDeleteLayoutButton.disabled = cancelDeleteLayoutButton.disabled = true;
  layoutMessage(status, "削除中…");
  try {
    if (cache !== currentLayoutCache()) throw new Error("OneDriveの接続またはアカウントを確認してください。");
    await window.OneDriveStorage.deleteInitialLayout(item);
    await storeLayouts(cache, cache.items.filter(row => row.id !== item.id));
    deleteLayoutDialog.close();
    deletingLayout = null;
    renderLayouts();
    layoutMessage(layoutStatus, `「${item.name}」を削除しました。`);
  } catch (error) {
    layoutMessage(status, error.message || "削除できませんでした。", true);
  } finally {
    confirmDeleteLayoutButton.disabled = cancelDeleteLayoutButton.disabled = false;
  }
});

function finishLayoutEdit() {
  if (playbackTimer || framePlayback || playbackVisual) stopPlayback(false);
  if (isCoachingMode) setCoachingMode(false);
  if (isFocusMode) setFocusMode(false);
  document.body.classList.remove("editing-layout");
  undoStack = layoutDraft.undoStack;
  redoStack = layoutDraft.redoStack;
  applySnapshot(layoutDraft.original);
  setTool(layoutDraft.tool);
  layoutDraft = null;
  resizeCanvas();
}

document.getElementById("defaultLayoutButton").addEventListener("click", () => {
  if (playbackTimer || framePlayback || playbackVisual) stopPlayback(false);
  pushUndo();
  applyLayout();
});
document.getElementById("cancelLayoutButton").addEventListener("click", finishLayoutEdit);
function promptLayoutName() {
  if (!layoutDraft || layoutNameDialog.open) return;
  if (playbackTimer || framePlayback || playbackVisual) stopPlayback(false);
  layoutMessage(layoutNameStatus, "");
  layoutNameDialog.showModal();
}
document.getElementById("nameLayoutButton").addEventListener("click", promptLayoutName);
document.getElementById("backToLayoutButton").addEventListener("click", () => layoutNameDialog.close());
layoutNameDialog.addEventListener("cancel", event => { if (layoutSaving) event.preventDefault(); });
document.getElementById("layoutNameForm").addEventListener("submit", async event => {
  event.preventDefault();
  if (layoutSaving || !layoutDraft) return;
  const name = layoutName.value.trim();
  if (!name || name === standardLayoutName || /["*:<>?\/\\|]|\.$/.test(name)) {
    layoutMessage(layoutNameStatus, "標準配置以外の名前を入力してください。OneDriveで使えない記号は除いてください。", true);
    layoutName.focus();
    return;
  }
  const storage = window.OneDriveStorage;
  const controls = [layoutName, document.getElementById("backToLayoutButton"), document.getElementById("saveLayoutButton")];
  layoutSaving = true;
  controls.forEach(control => { control.disabled = true; });
  layoutMessage(layoutNameStatus, "OneDriveに保存中…");
  try {
    const { cache, existing } = layoutDraft;
    if (cache !== currentLayoutCache()) {
      throw new Error("OneDriveの接続またはアカウントを確認してください。");
    }
    const entries = await storage.listInitialLayouts();
    if (entries.some(item => item.id !== existing?.id && item.name.toLowerCase() === name.toLowerCase())) {
      throw new Error("同じ名前が登録されています。別の名前を入力してください。");
    }
    await syncVideosToOneDrive(storage.layoutFolder, name);
    const snapshot = layoutSnapshot(createSnapshot());
    if (cache !== currentLayoutCache()) throw new Error("OneDriveのアカウントが変更されました。");
    const saved = await storage.saveInitialLayout(name, snapshot, existing);
    await storeLayouts(cache, [{ ...saved, snapshot }, ...(cache.items || entries).filter(item => item.id !== saved.id)]);
    layoutNameDialog.close();
    finishLayoutEdit();
    resetBoard(saved);
  } catch (error) {
    if (error.savedLayout && layoutDraft) {
      const { cache } = layoutDraft;
      const updated = { ...error.savedLayout, snapshot: layoutSnapshot(createSnapshot()) };
      layoutDraft.existing = updated;
      await storeLayouts(cache, cache.items.map(item => item.id === updated.id ? updated : item));
    }
    layoutMessage(layoutNameStatus, error.message || "保存に失敗しました。編集内容はそのままです。", true);
  } finally {
    layoutSaving = false;
    controls.forEach(control => { control.disabled = false; });
  }
});

// 現在作戦をPNGへ出力します。
function exportPng() {
  // CanvasをPNGデータへ変換します。
  const dataUrl = canvas.toDataURL("image/png");
  // ダウンロード用リンクを作ります。
  const link = document.createElement("a");
  // ファイル名に使えない文字を置換します。
  const safeName = (state.playName || "basketball-play").replace(/[\\/:*?"<>|]/g, "_");
  // ファイル名を設定します。
  link.download = `${safeName}.png`;
  // PNGデータをリンクへ設定します。
  link.href = dataUrl;
  // ダウンロードを開始します。
  link.click();
  // 結果を通知します。
  showToast("PNGを書き出しました");
}

// ブラウザーが録画できる動画形式を互換性の高い順に返します。
function getSupportedVideoFormat() {
  // Safari系はMP4、Chrome・Edge系はWebMを利用できるよう候補を並べます。
  const candidates = [
    { mimeType: "video/mp4;codecs=avc1.42E01E", extension: "mp4" },
    { mimeType: "video/mp4", extension: "mp4" },
    { mimeType: "video/webm;codecs=vp9", extension: "webm" },
    { mimeType: "video/webm;codecs=vp8", extension: "webm" },
    { mimeType: "video/webm", extension: "webm" }
  ];
  // 形式判定APIがない場合はブラウザーの既定形式を使います。
  const recorderClass = window.MediaRecorder;
  if (typeof recorderClass?.isTypeSupported !== "function") {
    return { mimeType: "", extension: "webm" };
  }
  // 最初に対応している形式を返します。
  return candidates.find((candidate) => recorderClass.isTypeSupported(candidate.mimeType)) ?? { mimeType: "", extension: "webm" };
}

// 動画保存ボタンの録画中表示を切り替えます。
function setVideoRecordingState(recording) {
  // HTMLが古い場合は処理しません。
  if (!exportVideoButton) {
    return;
  }
  // 赤い録画中表示を切り替えます。
  exportVideoButton.classList.toggle("recording", recording);
  // 支援技術へ現在状態を通知します。
  exportVideoButton.setAttribute("aria-busy", String(recording));
  // ヒントテキストを現在状態へ合わせます。
  const hint = recording ? "連続再生を動画へ録画中" : "連続再生を動画として保存";
  exportVideoButton.setAttribute("aria-label", hint);
  exportVideoButton.title = hint;
}

// スマートフォンでは、OSの保存画面を開く前に保存先を全画面で選べるようにします。
const recordingDialog = document.getElementById("recordingDialog");
const recordingName = document.getElementById("recordingName");
const recordingStatus = document.getElementById("recordingStatus");
const saveRecording = document.getElementById("saveRecording");
const closeRecording = document.getElementById("closeRecording");
let pendingRecording = null;

function downloadRecordedVideo(file) {
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.download = file.name;
  link.href = url;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 60000);
}

function updateRecordingAction() {
  const target = recordingDialog.querySelector("input:checked");
  saveRecording.textContent = target.value === "share" ? "共有メニューを開く"
    : target.value === "download" ? "ダウンロード" : "OneDriveに保存";
  layoutMessage(recordingStatus, "");
}

function presentRecording(blob, extension, completed) {
  const playName = playNameInput.value.trim() || state.playName || "basketball-play";
  const name = playName.replace(/[\\/:*?"<>|]/g, "_").slice(0, 111) + "-playback";
  const file = new File([blob], name + "." + extension, { type: "video/" + extension });
  if (!window.matchMedia("(max-width: 600px), (max-height: 600px) and (pointer: coarse)").matches) {
    downloadRecordedVideo(file);
    showToast((completed ? "動画" : "停止位置までの動画") + "（" + extension.toUpperCase() + "）を書き出しました");
    return;
  }

  const storage = window.OneDriveStorage;
  const account = oneDriveAccountKey();
  pendingRecording = { file, extension, account, busy: false };
  document.getElementById("recordingTitle").textContent = completed ? "録画した動画を保存" : "停止位置までの動画を保存";
  recordingName.value = name;
  document.getElementById("recordingExtension").textContent = "." + extension;
  const share = document.getElementById("recordingShareOption");
  share.hidden = !navigator.share || !navigator.canShare?.({ files: [file] });
  recordingDialog.querySelector(share.hidden ? '[value="download"]' : '[value="share"]').checked = true;

  const folders = document.getElementById("recordingFolders");
  folders.replaceChildren();
  if (account && storage.saveRecording) {
    const paths = normalizeSaveFolderList([playFolderInput.value, ...saveFolders]);
    for (const path of paths) {
      const label = document.createElement("label");
      const radio = document.createElement("input");
      radio.type = "radio";
      radio.name = "recordingTarget";
      radio.value = "folder";
      radio.dataset.folder = path;
      label.append(radio, document.createTextNode(displaySaveFolderPath(path)));
      folders.appendChild(label);
    }
    if (!paths.length) folders.textContent = "登録済みのフォルダがありません。";
  } else {
    folders.textContent = "OneDriveに接続してから録画すると、ここで保存先を選べます。";
  }
  updateRecordingAction();
  recordingDialog.showModal();
  recordingDialog.querySelector(".recording-content").scrollTop = 0;
}

recordingDialog.addEventListener("change", event => {
  if (event.target.name === "recordingTarget") updateRecordingAction();
});
recordingName.addEventListener("keydown", event => {
  if (event.key === "Enter" && !event.isComposing) recordingName.blur();
});
closeRecording.addEventListener("click", () => recordingDialog.close());
recordingDialog.addEventListener("cancel", event => {
  if (pendingRecording?.busy) event.preventDefault();
});
recordingDialog.addEventListener("close", () => {
  if (!recordingDialog.open) pendingRecording = null;
});

saveRecording.addEventListener("click", async () => {
  const recording = pendingRecording;
  if (!recording || recording.busy) return;
  const name = recordingName.value.trim();
  if (!name || /[\\/:*?"<>|]|\.$/.test(name)) {
    layoutMessage(recordingStatus, "ファイル名を確認してください。記号や末尾のピリオドは使えません。", true);
    recordingName.focus();
    return;
  }
  const target = recordingDialog.querySelector("input:checked");
  const file = new File([recording.file], name + "." + recording.extension, { type: recording.file.type });
  const controls = recordingDialog.querySelectorAll("input, button");
  recording.busy = true;
  controls.forEach(control => { control.disabled = true; });
  layoutMessage(recordingStatus, "");
  try {
    if (target.value === "share") {
      // iOSの共有にはボタン操作と同じタイミングでFileを渡します。
      await navigator.share({ files: [file] });
    } else if (target.value === "folder") {
      if (!recording.account || recording.account !== oneDriveAccountKey()) {
        throw new Error("OneDriveの接続が変わりました。端末に保存してください。");
      }
      layoutMessage(recordingStatus, "OneDriveに保存中…");
      await window.OneDriveStorage.saveRecording(target.dataset.folder, file);
      showToast("動画をOneDriveに保存しました");
    } else {
      downloadRecordedVideo(file);
      layoutMessage(recordingStatus, "ダウンロードを開始しました。保存を確認してから閉じてください。");
      return;
    }
    recordingDialog.close();
  } catch (error) {
    const message = error.name === "AbortError" ? "キャンセルしました。保存先を選び直せます。"
      : target.value === "share" ? "共有できませんでした。ダウンロードをお試しください。"
      : error.message || "動画を保存できませんでした。";
    layoutMessage(recordingStatus, message, error.name !== "AbortError");
  } finally {
    recording.busy = false;
    controls.forEach(control => { control.disabled = false; });
  }
});

// 全STEPの連続再生をCanvasから録画して動画へ保存します。
async function exportPlaybackVideoForUpdateGuard() {
  // 二重録画を防ぎます。
  if (activeVideoRecorder) {
    showToast("動画を録画中です");
    return;
  }
  // 通常再生中の開始操作は録画位置が曖昧になるため案内します。
  if (playbackTimer) {
    showToast("再生を停止してから動画保存を開始してください");
    return;
  }
  // 再生対象がない場合は録画を開始しません。
  if (!hasContinuousPlaybackContent()) {
    showToast("動画にする動作または複数STEPを作成してください");
    return;
  }
  // Canvas録画APIへ対応しているか確認します。
  if (typeof canvas.captureStream !== "function" || typeof window.MediaRecorder !== "function") {
    window.alert("このブラウザーは動画保存に対応していません。最新版のSafari、Chrome、Edgeでお試しください。");
    return;
  }

  // 録画用の値を初期化します。
  let stream = null;
  let recorder = null;
  let recorderDone = null;
  const chunks = [];
  try {
    // 録画開始前にCanvasを最新状態で描画します。
    render();
    // Canvasを30fpsの動画ストリームへ変換します。
    stream = canvas.captureStream(30);
    // 利用可能な動画形式を選びます。
    const format = getSupportedVideoFormat();
    // コート解像度に合わせて画質を確保します。
    const videoBitsPerSecond = Math.max(2500000, Math.min(8000000, canvas.width * canvas.height * 8));
    // 対応形式が判明している場合だけ明示して録画機を作ります。
    const options = format.mimeType ? { mimeType: format.mimeType, videoBitsPerSecond } : { videoBitsPerSecond };
    recorder = new window.MediaRecorder(stream, options);
    // 録画中状態を保存します。
    activeVideoRecorder = recorder;
    // 動画保存ボタンを録画中表示へ切り替えます。
    setVideoRecordingState(true);
    // 録画片を順番に保持します。
    recorder.addEventListener("dataavailable", (event) => {
      if (event.data?.size > 0) {
        chunks.push(event.data);
      }
    });
    // 録画停止またはエラーを待つPromiseを作ります。
    recorderDone = new Promise((resolve, reject) => {
      recorder.addEventListener("stop", resolve, { once: true });
      recorder.addEventListener("error", (event) => reject(event.error ?? new Error("動画録画に失敗しました")), { once: true });
    });
    // 録画片を定期的に受け取りながら開始します。
    recorder.start(250);
    // 最初の静止画を短時間入れて再生開始位置を見やすくします。
    await new Promise((resolve) => window.setTimeout(resolve, 350));
    // 全STEPを先頭から連続再生します。
    const completed = await playSteps();
    // 最終位置を動画へ残します。
    await new Promise((resolve) => window.setTimeout(resolve, 500));
    // 録画を停止します。
    if (recorder.state !== "inactive") {
      recorder.stop();
    }
    // 最終データが届くまで待ちます。
    await recorderDone;
    // データが作られなかった場合はエラーにします。
    if (chunks.length === 0) {
      throw new Error("動画データを作成できませんでした");
    }
    // 実際に出力された形式から拡張子を決めます。
    const actualMimeType = recorder.mimeType || chunks[0].type || format.mimeType || "video/webm";
    const extension = actualMimeType.includes("mp4") ? "mp4" : actualMimeType.includes("webm") ? "webm" : format.extension;
    presentRecording(new Blob(chunks, { type: actualMimeType }), extension, completed);
  } catch (error) {
    // 再生中なら安全に停止します。
    if (playbackTimer) {
      stopPlayback(false);
    }
    // 開発者向けに詳細を残します。
    console.error("動画を書き出せませんでした。", error);
    // 利用者へ簡潔に案内します。
    window.alert(`動画を書き出せませんでした。\n\n${error.message}`);
  } finally {
    // エラー時も録画機を停止します。
    if (recorder && recorder.state !== "inactive") {
      recorder.stop();
      try {
        await recorderDone;
      } catch {
        // 元のエラー表示を優先します。
      }
    }
    // Canvas録画用トラックを終了します。
    stream?.getTracks().forEach((track) => track.stop());
    // 録画中状態を解除します。
    activeVideoRecorder = null;
    setVideoRecordingState(false);
  }
}

// 現在作戦をJSONファイルへ書き出します。
function exportJson() {
  // 作戦名を最新入力値へ同期します。
  state.playName = playNameInput.value.trim() || "名称未設定の作戦";
  // 他ブラウザーで読み込めるデータ形式を作ります。
  const payload = {
    // ファイル形式を識別する名前です。
    format: "basketball-tactics-board",
    // 書出し形式のバージョンです。
    exportVersion: 1,
    // 書出し日時を記録します。
    exportedAt: new Date().toISOString(),
    // 作戦本体を保存します。
    snapshot: createSnapshot()
  };
  // JSON文字列を読みやすく整形します。
  const text = JSON.stringify(payload, null, 2);
  // JSONファイル用のBlobを作ります。
  const blob = new Blob([text], { type: "application/json" });
  // 一時URLを作ります。
  const url = URL.createObjectURL(blob);
  // ダウンロード用リンクを作ります。
  const link = document.createElement("a");
  // ファイル名に使えない文字を置換します。
  const safeName = state.playName.replace(/[\/:*?"<>|]/g, "_");
  // JSONファイル名を設定します。
  link.download = `${safeName}.json`;
  // 一時URLをリンクへ設定します。
  link.href = url;
  // ダウンロードを開始します。
  link.click();
  // 使用済み一時URLを解放します。
  URL.revokeObjectURL(url);
  // 結果を通知します。
  showToast("JSONを書き出しました");
}

// 選択されたJSONファイルを読み込みます。
async function importJsonForUpdateGuard(event) {
  // 選択されたファイルを取得します。
  const file = event.target.files?.[0];
  // ファイルがない場合は終了します。
  if (!file) {
    return;
  }
  try {
    // ファイル内容を文字列で読み込みます。
    const text = await file.text();
    // JSONへ変換します。
    const parsed = JSON.parse(text);
    // 書出し形式と直接スナップショット形式の両方に対応します。
    const snapshot = parsed?.snapshot ?? parsed;
    // STEP配列がないデータは不正として扱います。
    if (!Array.isArray(snapshot?.steps) || snapshot.steps.length === 0) {
      throw new Error("STEPデータがありません");
    }
    // 読込前の状態を元に戻せるよう保存します。
    pushUndo();
    // 読み込んだ作戦を状態へ適用します。
    applySnapshot(snapshot);
    // 以前の再生表示を解除します。
    playbackVisual = null;
    // Canvasサイズを再計算します。
    resizeCanvas();
    // 結果を通知します。
    showToast(`「${state.playName}」をJSONから読み込みました`);
  } catch (error) {
    // 読込失敗をコンソールへ記録します。
    console.error("JSON読込に失敗しました。", error);
    // 利用者へエラーを通知します。
    window.alert("JSONを読み込めませんでした。作戦ボードから書き出したJSONか確認してください。");
  } finally {
    // 同じファイルを再選択できるよう入力値を消します。
    importJsonInput.value = "";
  }
}

// フォルダ保存用APIの基準パスを定義します。
const DATA_FOLDER_API = "/api/tactics";

// START_APP.bat経由のフォルダ連携モードか判定します。
function isDataFolderMode() {
  // START_APP.batが起動するローカルホストだけをフォルダAPIとして扱います。
  return ["localhost", "127.0.0.1", "::1"].includes(window.location.hostname);
}

// GitHub Pagesなど、ローカルサーバーではない公開Webページか判定します。
function isHostedWebApp() {
  return /^https?:$/.test(window.location.protocol) && !isDataFolderMode();
}

// OneDrive設定ダイアログを表示します。
function openOneDriveSettings() {
  updateOneDriveInterface();
  if (!oneDriveDialog.open) oneDriveDialog.showModal();
}

// 歯車アイコンからOneDrive以外のアプリ設定を表示します。
function openAppSettings() {
  updateOneDriveInterface();
  updateTermsAgreementDisplay();
  if (!settingsDialog.open) settingsDialog.showModal();
}

const advancedConnectionSettings = document.getElementById('advancedConnectionSettings');
if (advancedConnectionSettings) advancedConnectionSettings.onclick = () => { settingsDialog.close(); openOneDriveSettings(); };
let connectionSync = { state: 'idle', title: '保存済みの作戦はOneDriveから読み込めます。', detail: '編集中の作戦は「保存」を押して登録してください。' };
async function syncConnectionLibrary() {
  connectionSync = { state: 'busy', title: '保存フォルダーと作戦の一覧を確認中…' }; updateOneDriveInterface();
  try {
    if (await syncSaveFoldersFromOneDrive() === false) throw new Error('保存フォルダーの同期が完了しませんでした。');
    await preloadOneDriveLibrary(true);
    if (libraryDialog.open) await renderLibrary({ cacheOnly: true });
    connectionSync = { state: 'synced', title: '一覧更新済み · ' + new Date().toLocaleTimeString('ja-JP'), detail: '編集中の作戦は「保存」を押して登録してください。' };
  } catch (error) {
    connectionSync = { state: 'error', title: '一覧の同期未完了', detail: error.message }; throw error;
  } finally { updateOneDriveInterface(); }
}
window.addEventListener('offline', () => updateOneDriveInterface());
window.addEventListener('online', () => updateOneDriveInterface());
const connectionUi = window.ZeroOneConnection.create({
  mount: '#zeroOneConnection', presentation: 'compact', connect: () => window.OneDriveStorage.signIn(),
  retry: async () => { await window.OneDriveStorage.checkConnection(); if (!window.OneDriveStorage.isConnected()) await window.OneDriveStorage.signIn(); },
  switchAccount: () => window.OneDriveStorage.signIn({ chooseAccount: true }),
  signOut: async () => { if (window.confirm('この端末のOneDrive接続を解除しますか？ OneDrive上のデータは削除されません。')) await window.OneDriveStorage.signOut(); },
  sync: syncConnectionLibrary, settings: openAppSettings, settingsLabel: 'バックアップ・保存設定'
});

// OneDriveの接続状態を画面へ反映します。
function updateOneDriveInterface(nextStatus = window.OneDriveStorage?.status?.() || {}) {
  if ((layoutCache || layoutDialog.open) && (layoutCache?.key || "") !== layoutAccountKey()) {
    layoutCache = null;
    if (deleteLayoutDialog.open) deleteLayoutDialog.close();
    if (layoutDialog.open) showLayouts();
  }
  connectionUi.update({ ...nextStatus, sync: navigator.onLine ? connectionSync : { state: 'offline', title: 'オフラインです。通信が戻ってから同期してください。' }, busy: connectionSync.state === 'busy', syncDisabled: !navigator.onLine, account: Boolean(nextStatus.username || nextStatus.account),
    state: !nextStatus.configured ? 'error' : nextStatus.state || 'checking',
    detail: !nextStatus.configured ? 'アプリの接続設定を確認してください。' : nextStatus.detail });
  const configured = Boolean(nextStatus.configured);
  const connected = Boolean(nextStatus.connected);
  const errorMessage = String(nextStatus.error || "");
  const accountLabel = nextStatus.name || nextStatus.username || "Microsoftアカウント";

  if (oneDriveClientIdInput && !oneDriveClientIdEditor?.hidden && document.activeElement !== oneDriveClientIdInput) {
    oneDriveClientIdInput.value = nextStatus.clientId || "";
  }
  if (oneDriveRedirectUriInput) {
    oneDriveRedirectUriInput.value = nextStatus.redirectUri || window.OneDriveStorage?.redirectUri?.() || "";
  }

  oneDriveConnectionCard?.classList.toggle("connected", connected);
  oneDriveConnectionCard?.classList.toggle("error", Boolean(errorMessage));
  if (nextStatus.state === "auth") {
    oneDriveConnectionTitle.textContent = "再接続が必要";
    oneDriveConnectionDetail.textContent = "ツールバーの雲アイコン「再接続」を押してください。";
  } else if (connected && nextStatus.state === "connected") {
    oneDriveConnectionTitle.textContent = "OneDriveへ接続済み";
    oneDriveConnectionDetail.textContent = `${accountLabel} の専用アプリフォルダへ作戦JSONと動画を保存します。`;
  } else if (errorMessage) {
    oneDriveConnectionTitle.textContent = "接続を確認してください";
    oneDriveConnectionDetail.textContent = errorMessage;
  } else if (configured) {
    oneDriveConnectionTitle.textContent = "Microsoftアカウントへ接続してください";
    oneDriveConnectionDetail.textContent = "接続後、PCとiPadで同じ作戦ライブラリを利用できます。";
  } else {
    oneDriveConnectionTitle.textContent = "初期設定が必要です";
    oneDriveConnectionDetail.textContent = "Microsoft EntraのクライアントIDを設定してください。";
  }

  if (bulkBackupButton) bulkBackupButton.disabled = bulkTransferInProgress || !connected;
  if (bulkRestoreButton) bulkRestoreButton.disabled = bulkTransferInProgress || !connected;
  if (resetOneDriveClientIdButton) {
    resetOneDriveClientIdButton.disabled = !window.OneDriveStorage?.hasClientIdOverride?.();
  }
  if (folderModeMessage) {
    folderModeMessage.textContent = connected
      ? `個人用OneDriveへ接続中：${accountLabel}（作戦JSON・動画を端末間で共有）`
      : configured
        ? "OneDriveへ接続すると、すべての端末で同じ作戦を開けます。"
        : "OneDrive保存を使うには初回設定を完了してください。";
  }
}

function readStoredRecord(key) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || "null");
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

function updateTermsAgreementDisplay() {
  const record = readStoredRecord(TERMS_STORAGE_KEY);
  document.getElementById("currentTermsVersion").textContent = TERMS_VERSION;
  document.getElementById("termsDialogVersion").textContent = TERMS_VERSION;
  document.getElementById("currentAppVersion").textContent = APP_VERSION;
  if (!termsAgreementStatus) return;
  if (record?.version === TERMS_VERSION && record.acceptedAt) {
    const date = new Date(record.acceptedAt);
    const label = Number.isNaN(date.getTime())
      ? record.acceptedAt
      : new Intl.DateTimeFormat("ja-JP", { dateStyle: "medium", timeStyle: "short" }).format(date);
    termsAgreementStatus.textContent = `同意日時：${label}`;
  } else {
    termsAgreementStatus.textContent = "未同意";
  }
}

// アプリ版では有料販売と矛盾する文言を置き換え、SNS確認を規約同意から分離します。
function applyNativeTermsCopy() {
  if (!NATIVE_CANVAS_TERMS) return;
  document.getElementById("termsIntroduction").textContent = "このアプリは、個人が開発したバスケットボール作戦作成アプリです。本アプリを利用する前に、以下の内容をご確認ください。";
  document.getElementById("termsPricing").textContent = "本アプリの購入価格はApp Storeの表示をご確認ください。通信費、端末費用、MicrosoftアカウントやOneDriveに関する費用などは、利用者の負担となります。";
  document.getElementById("termsContact").textContent = "不具合や要望は、App Storeに掲載されるサポート窓口からご連絡ください。";
  // アプリ版ではInstagramの案内・リンク自体を規約画面から削除します。
  document.getElementById("termsInstagramPanel")?.remove();
  // フォロー済みの自己申告はアプリ版で表示せず、保存もしません。
  instagramFollowedCheckbox.checked = false;
  document.getElementById("instagramFollowedLabel")?.remove();
}

function openTermsDialog(required = false) {
  applyNativeTermsCopy();
  const record = readStoredRecord(TERMS_STORAGE_KEY);
  termsRequired = required;
  if (oneDriveDialog?.open) oneDriveDialog.close();
  if (settingsDialog?.open) settingsDialog.close();
  closeTermsButton.hidden = required;
  termsAcceptCheckbox.checked = record?.version === TERMS_VERSION;
  if (!NATIVE_CANVAS_TERMS) instagramFollowedCheckbox.checked = Boolean(record?.instagramFollowed);
  acceptTermsButton.disabled = !termsAcceptCheckbox.checked;
  if (!termsDialog.open) termsDialog.showModal();
}

function hasCompletedGuide() {
  return readStoredRecord(GUIDE_STORAGE_KEY)?.version === GUIDE_VERSION;
}

function renderGuidePage() {
  const page = GUIDE_PAGES[guidePageIndex] || GUIDE_PAGES[0];
  guideProgress.textContent = `${guidePageIndex + 1} / ${GUIDE_PAGES.length}`;
  guideIcon.textContent = page.icon;
  guideTitle.textContent = page.title;
  guideBody.textContent = page.body;
  guidePreviousButton.disabled = guidePageIndex === 0;
  const isLast = guidePageIndex === GUIDE_PAGES.length - 1;
  guideNextButton.hidden = isLast;
  guideFinishButton.hidden = !isLast;
}

function openGuide() {
  if (oneDriveDialog?.open) oneDriveDialog.close();
  if (settingsDialog?.open) settingsDialog.close();
  guidePageIndex = 0;
  renderGuidePage();
  if (!guideDialog.open) guideDialog.showModal();
}

function completeGuide(skipped) {
  localStorage.setItem(GUIDE_STORAGE_KEY, JSON.stringify({
    version: GUIDE_VERSION,
    completedAt: new Date().toISOString(),
    skipped: Boolean(skipped)
  }));
  if (guideDialog.open) guideDialog.close();
  showToast(skipped ? "操作ガイドをスキップしました" : "準備が完了しました");
}

function initializeFirstRunExperience() {
  updateTermsAgreementDisplay();
  const termsRecord = readStoredRecord(TERMS_STORAGE_KEY);
  if (termsRecord?.version !== TERMS_VERSION) {
    openTermsDialog(true);
    return;
  }
  if (!hasCompletedGuide()) {
    openGuide();
  }
}

function setBulkTransferBusy(busy, message = "") {
  bulkTransferInProgress = Boolean(busy);
  if (bulkTransferStatus && message) bulkTransferStatus.textContent = message;
  if (bulkBackupButton) {
    bulkBackupButton.disabled = bulkTransferInProgress || !window.OneDriveStorage?.isConnected();
    bulkBackupButton.setAttribute("aria-busy", String(bulkTransferInProgress));
  }
  if (bulkRestoreButton) {
    bulkRestoreButton.disabled = bulkTransferInProgress || !window.OneDriveStorage?.isConnected();
    bulkRestoreButton.setAttribute("aria-busy", String(bulkTransferInProgress));
  }
  if (restoreConflictMode) restoreConflictMode.disabled = bulkTransferInProgress;
}

function requireOneDriveForBulkTransfer() {
  if (window.OneDriveStorage?.isConnected()) return true;
  window.alert("一括バックアップ・一括復元を利用するには、先にOneDriveへ接続してください。");
  updateOneDriveInterface();
  return false;
}

function backupFileName(date = new Date()) {
  const parts = new Intl.DateTimeFormat("ja-JP", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false
  }).formatToParts(date).reduce((result, part) => ({ ...result, [part.type]: part.value }), {});
  return `basketball-tactics-board-backup-${parts.year}-${parts.month}-${parts.day}-${parts.hour}${parts.minute}${parts.second}.json`;
}

function downloadJsonBlob(data, filename) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

async function runBulkBackup() {
  if (!requireOneDriveForBulkTransfer() || bulkTransferInProgress) return;
  if (!window.confirm("OneDriveに保存されているすべての作戦を、1つのバックアップJSONとして端末へ保存します。\n\n一括バックアップを開始しますか？")) return;
  setBulkTransferBusy(true, "OneDriveから作戦一覧を取得しています…");
  try {
    const result = await window.OneDriveStorage.backupAll((progress) => {
      bulkTransferStatus.textContent = `バックアップ中… ${progress.completed} / ${progress.total}件`;
    });
    if (result.plays.length === 0 && result.failures.length > 0) {
      throw new Error("すべての作戦データの取得に失敗しました。");
    }
    const filename = backupFileName();
    const payload = {
      format: BACKUP_FORMAT,
      formatVersion: BACKUP_FORMAT_VERSION,
      createdAt: new Date().toISOString(),
      appVersion: APP_VERSION,
      saveFolders: saveFolders,
      playCount: result.plays.length,
      plays: result.plays
    };
    downloadJsonBlob(payload, filename);
    const summary = `バックアップ成功：${result.plays.length}件\n取得失敗：${result.failures.length}件\n保存ファイル：${filename}`;
    bulkTransferStatus.textContent = summary;
    window.alert(`一括バックアップが完了しました。\n\n${summary}`);
  } catch (error) {
    console.error("一括バックアップに失敗しました。", error);
    const message = error?.message === "すべての作戦データの取得に失敗しました。"
      ? error.message
      : "一括バックアップを作成できませんでした。OneDriveの接続と通信状態を確認してください。";
    bulkTransferStatus.textContent = message;
    window.alert(message);
  } finally {
    setBulkTransferBusy(false);
  }
}

function validateBackupFile(parsed) {
  if (!parsed || typeof parsed !== "object" || parsed.format !== BACKUP_FORMAT) {
    throw new Error("このファイルはZEROONE CANVASの一括バックアップ形式ではありません。");
  }
  if (Number(parsed.formatVersion) !== BACKUP_FORMAT_VERSION) {
    throw new Error(`このバックアップの形式バージョン（${parsed.formatVersion ?? "不明"}）には対応していません。`);
  }
  if (!Array.isArray(parsed.plays)) {
    throw new Error("バックアップ内の作戦一覧が正しい形式ではありません。");
  }
  return parsed;
}

function backupEntryDetails(entry, index) {
  if (!entry || typeof entry !== "object" || !entry.data || typeof entry.data !== "object") {
    throw new Error(`${index + 1}件目の作戦データが正しい形式ではありません。`);
  }
  const snapshot = entry.data?.snapshot ?? entry.data;
  if (!Array.isArray(snapshot?.steps) || snapshot.steps.length === 0) {
    throw new Error(`${entry.name || `${index + 1}件目`}：STEPデータがありません。`);
  }
  const pathParts = String(entry.relativePath || "").replace(/\\/g, "/").split("/").filter(Boolean);
  const pathFile = pathParts.pop() || "";
  const folder = String(entry.folder || pathParts.join("/") || snapshot?.libraryMeta?.folder || "Shared").trim() || "Shared";
  const name = [entry.name, snapshot.playName, pathFile.replace(/\.json$/i, ""), `復元した作戦 ${index + 1}`]
    .map((value) => String(value || "").trim())
    .find(Boolean);
  return { entry, snapshot, folder, name };
}

function normalizedOneDrivePath(folder, name) {
  return String(window.OneDriveStorage.buildRelativePath(folder, name)).replace(/\\/g, "/").toLocaleLowerCase("ja-JP");
}

function payloadWithRenamedPlay(data, name, folder) {
  const copied = JSON.parse(JSON.stringify(data));
  const snapshot = copied?.snapshot ?? copied;
  snapshot.playName = name;
  snapshot.libraryMeta = {
    ...(snapshot.libraryMeta && typeof snapshot.libraryMeta === "object" ? snapshot.libraryMeta : {}),
    folder
  };
  return copied;
}

async function restoreBackupFile(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  if (!requireOneDriveForBulkTransfer() || bulkTransferInProgress) {
    bulkRestoreInput.value = "";
    return;
  }
  if (file.size > MAX_BACKUP_FILE_BYTES) {
    window.alert("バックアップファイルが大きすぎます。50MB以下のJSONファイルを選択してください。");
    bulkRestoreInput.value = "";
    return;
  }
  setBulkTransferBusy(true, "バックアップファイルを確認しています…");
  try {
    let parsed;
    try {
      parsed = JSON.parse(await file.text());
    } catch {
      throw new Error("JSONを読み込めませんでした。ファイルが破損していないか確認してください。");
    }
    const backup = validateBackupFile(parsed);
    const validEntries = [];
    const failures = [];
    backup.plays.forEach((entry, index) => {
      try {
        validEntries.push(backupEntryDetails(entry, index));
      } catch (error) {
        failures.push({ name: entry?.name || `${index + 1}件目`, reason: error.message });
      }
    });
    if (validEntries.length === 0) {
      throw new Error("復元できる作戦データがありません。バックアップファイルの内容を確認してください。");
    }
    const mode = restoreConflictMode.value;
    const modeLabel = mode === "overwrite" ? "上書き" : mode === "rename" ? "別名で保存" : "スキップ";
    if (!window.confirm(`${validEntries.length}件の作戦をOneDriveへ復元します。\n\n同名作戦の処理：${modeLabel}\n事前検証で復元できない作戦：${failures.length}件\n\n復元を開始しますか？`)) {
      bulkTransferStatus.textContent = "一括復元をキャンセルしました。";
      return;
    }
    bulkTransferStatus.textContent = "OneDriveの保存済み作戦を確認しています…";
    const existing = await preloadOneDriveLibrary(true);
    const occupiedPaths = new Set(existing.map((item) => String(item.relativePath || "").replace(/\\/g, "/").toLocaleLowerCase("ja-JP")));
    const result = { success: 0, overwritten: 0, renamed: 0, skipped: 0 };
    for (let index = 0; index < validEntries.length; index += 1) {
      const item = validEntries[index];
      bulkTransferStatus.textContent = `復元中… ${index + 1} / ${validEntries.length}件`;
      try {
        const originalPath = normalizedOneDrivePath(item.folder, item.name);
        const hasConflict = occupiedPaths.has(originalPath);
        if (hasConflict && mode === "skip") {
          result.skipped += 1;
          continue;
        }
        let targetName = item.name;
        let renamed = false;
        let overwritten = false;
        if (hasConflict && mode === "rename") {
          let suffix = 2;
          while (occupiedPaths.has(normalizedOneDrivePath(item.folder, `${item.name} (${suffix})`))) suffix += 1;
          targetName = `${item.name} (${suffix})`;
          renamed = true;
        } else if (hasConflict && mode === "overwrite") {
          overwritten = true;
        }
        const data = targetName === item.name
          ? item.entry.data
          : payloadWithRenamedPlay(item.entry.data, targetName, item.folder);
        await window.OneDriveStorage.save(item.folder, targetName, data);
        occupiedPaths.add(normalizedOneDrivePath(item.folder, targetName));
        result.success += 1;
        if (renamed) result.renamed += 1;
        if (overwritten) result.overwritten += 1;
      } catch (error) {
        console.error(`「${item.name}」の復元に失敗しました。`, error);
        failures.push({ name: item.name, reason: "OneDriveへ保存できませんでした。" });
      }
    }
    // バックアップに保存された一覧と復元対象の保存先を、現在の一覧へ安全に追加します。
    const restoredFolders = normalizeSaveFolderList([
      ...saveFolders,
      ...(Array.isArray(backup.saveFolders) ? backup.saveFolders : []),
      ...validEntries.map((item) => item.folder)
    ]);
    if (JSON.stringify(restoredFolders) !== JSON.stringify(saveFolders)) {
      await applySaveFolders(restoredFolders);
    }
    if (result.success > 0) {
      await preloadOneDriveLibrary(true);
    }
    const failureDetails = failures.slice(0, 6).map((failure) => `・${failure.name}：${failure.reason}`).join("\n");
    const summary = `復元成功：${result.success}件\n上書き：${result.overwritten}件\n別名保存：${result.renamed}件\nスキップ：${result.skipped}件\n失敗：${failures.length}件`;
    bulkTransferStatus.textContent = `${summary}${failureDetails ? `\n${failureDetails}` : ""}`;
    if (result.success === 0 && failures.length > 0) {
      window.alert(`一括復元に失敗しました。\n\n${summary}\n${failureDetails}`);
    } else {
      window.alert(`一括復元が完了しました。\n\n${summary}${failureDetails ? `\n\n${failureDetails}` : ""}`);
    }
  } catch (error) {
    console.error("一括復元に失敗しました。", error);
    const message = error?.message || "バックアップファイルを復元できませんでした。";
    bulkTransferStatus.textContent = message;
    window.alert(message);
  } finally {
    bulkRestoreInput.value = "";
    setBulkTransferBusy(false);
  }
}

// JSON書出しとフォルダ保存で共通利用するデータを作ります。
function createExportPayload() {
  // 作戦名を最新入力値へ同期します。
  state.playName = playNameInput.value.trim() || "名称未設定の作戦";
  // 他PCでも読み込める形式を返します。
  return {
    // ファイル形式を識別する名前です。
    format: "basketball-tactics-board",
    // 書出し形式のバージョンです。
    exportVersion: 1,
    // 保存日時を記録します。
    exportedAt: new Date().toISOString(),
    // 作戦本体を保存します。
    snapshot: createSnapshot()
  };
}

// 初期名のまま保存して既存作戦を上書きしないようにします。
function validatePlayNameForSave(name) {
  if (String(name || "").trim().toLowerCase() !== "new play") {
    return true;
  }
  window.alert("「new play」のままでは保存できません。\n\n上部の作戦名を変更してから、もう一度保存してください。");
  playNameInput.focus();
  playNameInput.select();
  return false;
}

// 保存済み作戦が今回の保存先と同じフォルダ・同じ名前か確認します。
function isSameLibraryTarget(item, name, folder) {
  const samePlayName = String(item?.name || "") === name;
  if (item?.source === "local" || !item?.relativePath) {
    return samePlayName;
  }
  const normalizedFolder = String(folder || "Shared").replace(/\\/g, "/").replace(/^\/+|\/+$/g, "");
  const pathParts = String(item.relativePath).replace(/\\/g, "/").replace(/^\/+|\/+$/g, "").split("/");
  const existingFileName = pathParts.pop();
  const targetFileName = `${String(name || "")
    .replace(/["*:<>?\/\\|]/g, "_")
    .replace(/[.\s]+$/g, "")
    .trim()
    .slice(0, 120) || "名称未設定の作戦"}.json`;
  return pathParts.join("/") === normalizedFolder && (samePlayName || existingFileName === targetFileName);
}

// 同じ保存先がある場合は、利用者が明示的に了承したときだけ上書きします。
function confirmLibraryOverwrite(items, name, folder) {
  const existing = (items || []).find((item) => isSameLibraryTarget(item, name, folder));
  if (!existing) {
    return true;
  }
  return window.confirm(
    `「${name}」は ${folder || "Shared"} に既に保存されています。\n\n上書きしますか？\n\n新規保存する場合は「キャンセル」を押し、作戦名を変更してください。`
  );
}

// フォルダAPIへ通信し、JSON応答を取得します。
async function requestFolderApi(path, options = {}) {
  // APIへ通信します。
  const response = await fetch(`${DATA_FOLDER_API}${path}`, options);
  // 応答本文をJSONとして読み込みます。
  const result = await response.json().catch(() => ({}));
  // HTTPエラーまたはAPIエラーの場合は例外にします。
  if (!response.ok || result.success === false) {
    // サーバー側メッセージがあれば利用します。
    throw new Error(result.message || `フォルダAPIエラー: ${response.status}`);
  }
  // 正常な応答を返します。
  return result;
}

// 保存が終わるまで表示を残し、連打による重複書込みを防ぎます。
let playSaveInProgress = false;
async function savePlayToLibraryForUpdateGuard() {
  if (layoutDraft) return promptLayoutName();
  if (playSaveInProgress) return;
  playSaveInProgress = true;
  const button = document.getElementById("savePlayButton");
  const progress = document.getElementById("saveProgress");
  button.disabled = true;
  button.setAttribute("aria-busy", "true");
  button.setAttribute("aria-label", "保存中…");
  progress.hidden = false;
  try {
    await performPlaySave();
  } finally {
    playSaveInProgress = false;
    progress.hidden = true;
    button.disabled = false;
    button.setAttribute("aria-busy", "false");
    button.setAttribute("aria-label", "作戦を保存");
  }
}

// 既存のOneDrive・選択フォルダ・端末内の保存処理です。
async function performPlaySave() {
  // 入力欄から作戦名を取得します。
  const name = playNameInput.value.trim() || "名称未設定の作戦";
  // 利用者が選択した保存フォルダを取得します。
  const selectedFolder = normalizeSaveFolderPath(playFolderInput?.value || state.libraryMeta?.folder);
  // 保存フォルダがすべて削除されている場合は、先に追加を案内します。
  if (!selectedFolder) {
    await openSaveFolderManager();
    setSaveFolderManagerStatus("作戦を保存するフォルダを追加してください。", true);
    showToast("保存フォルダを追加してください");
    return;
  }
  // 状態へ作戦名を反映します。
  state.playName = name;
  // ライブラリ管理情報を入力欄から反映します。
  state.libraryMeta = {
    folder: selectedFolder,
    tags: String(playTagsInput?.value || "").split(",").map((tag) => tag.trim()).filter(Boolean),
    favorite: Boolean(playFavoriteInput?.checked)
  };
  // 初期名のままでは保存を開始しません。
  if (!validatePlayNameForSave(name)) {
    return;
  }
  // OneDriveが設定済みの場合は、端末共通の専用フォルダへ保存します。
  if (window.OneDriveStorage?.isConfigured()) {
    if (!window.OneDriveStorage.isConnected()) {
      autosave();
      document.querySelector("#zeroOneConnection .zoc-primary")?.focus();
      showToast("雲アイコンからOneDriveへ接続してから、もう一度保存してください");
      return;
    }
    try {
      // 起動時に先読みした一覧を使い、保存確認のための全件再読込を避けます。
      const library = await readLibrary();
      if (!confirmLibraryOverwrite(library, name, state.libraryMeta.folder)) {
        showToast("保存をキャンセルしました");
        return;
      }
      const videoSync = await syncVideosToOneDrive(state.libraryMeta.folder, name);
      const payload = createExportPayload();
      const result = await window.OneDriveStorage.save(state.libraryMeta.folder, name, payload);
      // 保存結果を端末キャッシュへ即反映し、次回一覧表示と読込を通信なしにします。
      upsertLibraryCacheItem({
        id: result.id,
        name,
        relativePath: result.relativePath,
        updatedAt: result.updatedAt || new Date().toISOString(),
        stepCount: payload.snapshot.steps.length,
        tags: [...state.libraryMeta.tags],
        favorite: state.libraryMeta.favorite,
        snapshot: payload.snapshot,
        source: "onedrive"
      });
      autosave();
      const videoMessage = videoSync.total > 0
        ? `（動画${videoSync.total}件を同期${videoSync.uploaded > 0 ? `・新規${videoSync.uploaded}件` : ""}）`
        : "";
      showToast(`OneDriveへ保存しました${videoMessage}：${result.relativePath}`);
      return;
    } catch (error) {
      console.error("OneDriveへの保存に失敗しました。", error);
      window.alert("OneDriveへ保存できませんでした。\n\n" + error.message);
      return;
    }
  }
  // 公開Web版では、未設定のまま端末内保存へ切り替えず設定画面を案内します。
  if (isHostedWebApp()) {
    autosave();
    openOneDriveSettings();
    showToast("OneDriveの初期設定を完了してください");
    return;
  }
  // ブラウザーで選択したフォルダへ直接保存します。
  if (!isDataFolderMode() && window.PlayFolderAccess?.hasHandle()) {
    try {
      const library = await window.PlayFolderAccess.list();
      if (!confirmLibraryOverwrite(library, name, state.libraryMeta.folder)) {
        showToast("保存をキャンセルしました");
        return;
      }
      const payload = createExportPayload();
      const relativePath = await window.PlayFolderAccess.save(state.libraryMeta.folder, name, payload);
      autosave();
      showToast(`選択フォルダへ保存しました：${relativePath}`);
      return;
    } catch (error) {
      console.error("選択フォルダへの保存に失敗しました。", error);
      window.alert("選択フォルダへ保存できませんでした。\n\n" + error.message);
      return;
    }
  }
  // START_APP.bat経由でない場合は従来のブラウザー保存を使います。
  if (!isDataFolderMode()) {
    // 従来のローカル保存を実行します。
    savePlayToLocalLibrary();
    // 処理を終了します。
    return;
  }
  try {
    const existingResult = await requestFolderApi("/list");
    const existingItems = (existingResult.items || []).map((item) => ({ ...item, source: "folder" }));
    if (!confirmLibraryOverwrite(existingItems, name, state.libraryMeta.folder)) {
      showToast("保存をキャンセルしました");
      return;
    }
    // 保存用データを作ります。
    const payload = createExportPayload();
    // フォルダ保存APIへ作戦を送ります。
    const result = await requestFolderApi("/save", {
      // 保存処理なのでPOSTを使います。
      method: "POST",
      // JSON本文であることを指定します。
      headers: { "Content-Type": "application/json" },
      // 作戦名と保存データを送ります。
      body: JSON.stringify({ name, folder: state.libraryMeta.folder, data: payload })
    });
    // 自動保存も更新します。
    autosave();
    // 保存先を通知します。
    showToast(`2_Play_Dataへ保存しました：${result.relativePath || `${name}.json`}`);
  } catch (error) {
    // エラー内容を記録します。
    console.error("2_Play_Dataへの保存に失敗しました。", error);
    // 起動方法を含めて利用者へ案内します。
    window.alert("2_Play_Dataへ保存できませんでした。START_APP.batから起動しているか確認してください。\n\n" + error.message);
  }
}

// HTMLを直接開いた場合に従来のブラウザー保存を実行します。
function savePlayToLocalLibrary() {
  // 入力欄から作戦名を取得します。
  const name = playNameInput.value.trim() || "名称未設定の作戦";
  // 状態へ作戦名を反映します。
  state.playName = name;
  // 既存ライブラリを取得します。
  const library = readLocalLibrary();
  // 同名作戦の位置を探します。
  const targetFolder = normalizeSaveFolderPath(state.libraryMeta?.folder);
  const existingIndex = library.findIndex((item) => (
    item.name === name
    && normalizeSaveFolderPath(item.snapshot?.libraryMeta?.folder) === targetFolder
  ));
  if (existingIndex >= 0 && !confirmLibraryOverwrite([library[existingIndex]], name, state.libraryMeta?.folder || "Shared")) {
    showToast("保存をキャンセルしました");
    return;
  }
  // 保存データを作ります。
  const item = {
    // 既存IDまたは新規IDを設定します。
    id: existingIndex >= 0 ? library[existingIndex].id : makeId("play"),
    // 作戦名を設定します。
    name,
    // 更新日時を設定します。
    updatedAt: new Date().toISOString(),
    // 作戦本体を設定します。
    snapshot: createSnapshot(),
    // 保存元を識別します。
    source: "local"
  };
  // 同名作戦がある場合は上書きします。
  if (existingIndex >= 0) {
    // 対象位置を新しいデータへ差し替えます。
    library.splice(existingIndex, 1, item);
  } else {
    // 新規作戦の場合は先頭へ追加します。
    library.unshift(item);
  }
  // ライブラリをブラウザーへ保存します。
  localStorage.setItem(LIBRARY_KEY, JSON.stringify(library));
  // 自動保存も更新します。
  autosave();
  // 結果を通知します。
  showToast(existingIndex >= 0 ? "ブラウザー内の同名作戦を上書きしました" : "ブラウザー内へ保存しました");
}

// ブラウザー内の保存済み作戦を読み込みます。
function readLocalLibrary() {
  // 保存文字列を取得します。
  const raw = localStorage.getItem(LIBRARY_KEY);
  // 保存がない場合は空配列を返します。
  if (!raw) {
    // 空配列を返します。
    return [];
  }
  try {
    // JSONへ変換し、保存元情報を補って返します。
    return JSON.parse(raw).map((item) => ({ ...item, source: "local" }));
  } catch (error) {
    // 変換失敗を記録します。
    console.error("ブラウザー保存の読込に失敗しました。", error);
    // 安全のため空配列を返します。
    return [];
  }
}

// 接続中アカウントごとのライブラリキャッシュキーを返します。
function getLibraryCacheAccountKey() {
  const status = window.OneDriveStorage?.status?.() || {};
  const account = String(status.username || status.name || "default").trim().toLocaleLowerCase("ja-JP");
  return `onedrive:${account}`;
}

// 先読み済み作戦を保存するIndexedDBを開きます。
function openLibraryCacheDatabase() {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) {
      reject(new Error("この端末は作戦の先読み保存に対応していません"));
      return;
    }
    const request = window.indexedDB.open(LIBRARY_CACHE_DATABASE_NAME, 1);
    request.addEventListener("upgradeneeded", () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(LIBRARY_CACHE_STORE_NAME)) {
        database.createObjectStore(LIBRARY_CACHE_STORE_NAME);
      }
    });
    request.addEventListener("success", () => resolve(request.result), { once: true });
    request.addEventListener("error", () => reject(request.error ?? new Error("作戦キャッシュを開けませんでした")), { once: true });
  });
}

// 現在アカウントの端末キャッシュを読み込みます。
async function hydrateLibraryCache() {
  const accountKey = getLibraryCacheAccountKey();
  if (libraryCacheHydrated && libraryCacheAccountKey === accountKey) return lastLibraryItems;
  libraryCacheHydrated = true;
  libraryCacheAccountKey = accountKey;
  libraryCacheKnown = false;
  lastLibraryItems = [];
  libraryCacheFetchedAt = 0;
  try {
    const database = await openLibraryCacheDatabase();
    try {
      const record = await new Promise((resolve, reject) => {
        const request = database.transaction(LIBRARY_CACHE_STORE_NAME, "readonly").objectStore(LIBRARY_CACHE_STORE_NAME).get(accountKey);
        request.addEventListener("success", () => resolve(request.result ?? null), { once: true });
        request.addEventListener("error", () => reject(request.error ?? new Error("作戦キャッシュを読み込めませんでした")), { once: true });
      });
      if (record && Array.isArray(record.items)) {
        lastLibraryItems = record.items;
        libraryCacheFetchedAt = Number(record.fetchedAt) || 0;
        libraryCacheKnown = true;
      }
    } finally {
      database.close();
    }
  } catch (error) {
    console.warn("端末の作戦キャッシュを利用できませんでした。", error);
  }
  return lastLibraryItems;
}

// 現在のOneDrive一覧と作戦本体を端末へ保存します。
async function persistLibraryCacheForUpdateGuard() {
  if (!window.indexedDB || !libraryCacheAccountKey) return;
  try {
    const database = await openLibraryCacheDatabase();
    try {
      await new Promise((resolve, reject) => {
        const transaction = database.transaction(LIBRARY_CACHE_STORE_NAME, "readwrite");
        transaction.objectStore(LIBRARY_CACHE_STORE_NAME).put({
          fetchedAt: libraryCacheFetchedAt,
          items: lastLibraryItems
        }, libraryCacheAccountKey);
        transaction.addEventListener("complete", resolve, { once: true });
        transaction.addEventListener("error", () => reject(transaction.error ?? new Error("作戦キャッシュを保存できませんでした")), { once: true });
      });
    } finally {
      database.close();
    }
  } catch (error) {
    console.warn("作戦の先読み結果を端末へ保存できませんでした。", error);
  }
}

// キャッシュの期限を判定します。
function isLibraryCacheStale() {
  return !libraryCacheKnown || Date.now() - libraryCacheFetchedAt >= LIBRARY_CACHE_MAX_AGE;
}

// OneDriveの更新日時を確認し、変更されたJSONだけを読み込んでキャッシュを更新します。
async function preloadOneDriveLibrary(force = false) {
  if (!window.OneDriveStorage?.isConnected()) return lastLibraryItems;
  await hydrateLibraryCache();
  if (!force && !isLibraryCacheStale()) return lastLibraryItems;
  if (libraryPreloadPromise) return libraryPreloadPromise;
  libraryPreloadPromise = (async () => {
    const library = await window.OneDriveStorage.list({ cachedItems: lastLibraryItems });
    lastLibraryItems = library;
    libraryCacheFetchedAt = Date.now();
    libraryCacheKnown = true;
    syncLibraryFolderFilter(library);
    await persistLibraryCache();
    return library;
  })().finally(() => {
    libraryPreloadPromise = null;
  });
  return libraryPreloadPromise;
}

// 保存直後の作戦を通信なしで一覧キャッシュへ反映します。
function upsertLibraryCacheItem(item) {
  const index = lastLibraryItems.findIndex((saved) => saved.id === item.id || saved.relativePath === item.relativePath);
  if (index >= 0) lastLibraryItems.splice(index, 1, item);
  else lastLibraryItems.push(item);
  lastLibraryItems.sort((left, right) => String(right.updatedAt || "").localeCompare(String(left.updatedAt || "")));
  libraryCacheFetchedAt = Date.now();
  libraryCacheKnown = true;
  void persistLibraryCache();
}

// 削除済み作戦を一覧キャッシュから除きます。
function removeLibraryCacheItem(item) {
  lastLibraryItems = lastLibraryItems.filter((saved) => saved.id !== item.id);
  libraryCacheFetchedAt = Date.now();
  libraryCacheKnown = true;
  void persistLibraryCache();
}

// 保存済み作戦一覧を表示します。
async function openLibrary() {
  // 公開版でOneDrive未接続の場合は、先に接続設定を案内します。
  if ((isHostedWebApp() || window.OneDriveStorage?.isConfigured()) && !window.OneDriveStorage?.isConnected()) {
    document.querySelector("#zeroOneConnection .zoc-primary")?.focus();
    showToast("雲アイコンからOneDriveへ接続してください");
    return;
  }
  // 先にダイアログを開き、端末キャッシュを即時表示します。
  libraryDialog.showModal();
  await hydrateLibraryCache();
  await renderLibrary({ cacheOnly: true });
  // 古いキャッシュだけを表示している場合は裏で差分更新します。
  if (window.OneDriveStorage?.isConnected() && isLibraryCacheStale()) {
    void preloadOneDriveLibrary().then(() => {
      if (libraryDialog.open) void renderLibrary({ cacheOnly: true });
    }).catch((error) => console.warn("OneDrive作戦の先読みに失敗しました。", error));
  }
}

// 保存済み作戦一覧を取得します。
async function readLibrary(options = {}) {
  // OneDrive設定済みの場合は、どの端末でも共通のライブラリを取得します。
  if (window.OneDriveStorage?.isConfigured()) {
    if (!window.OneDriveStorage.isConnected()) {
      throw new Error("OneDriveへ接続してください。");
    }
    await hydrateLibraryCache();
    if (options.cacheOnly && libraryCacheKnown) return lastLibraryItems;
    return await preloadOneDriveLibrary(Boolean(options.forceRefresh));
  }
  // 公開Web版はOneDrive設定が完了するまでライブラリを表示しません。
  if (isHostedWebApp()) {
    throw new Error("OneDriveの初期設定を完了してください。");
  }
  // フォルダ連携モードの場合は2_Play_Dataを読み込みます。
  if (isDataFolderMode()) {
    // サーバーから一覧を取得します。
    const result = await requestFolderApi("/list");
    // フォルダ保存元を付けて返します。
    return (result.items || []).map((item) => ({ ...item, source: "folder" }));
  }
  // 選択済みブラウザーフォルダがある場合はそこを読み込みます。
  if (window.PlayFolderAccess?.hasHandle()) {
    return await window.PlayFolderAccess.list();
  }
  // 直接起動時はブラウザー保存を返します。
  return readLocalLibrary();
}

// ライブラリ項目から保存フォルダ部分だけを取得します。
function getLibraryItemFolder(item) {
  const snapshotFolder = item?.snapshot?.libraryMeta?.folder;
  if (snapshotFolder) return normalizeSaveFolderPath(snapshotFolder);
  if (item?.folder) return normalizeSaveFolderPath(item.folder);
  const pathParts = String(item?.relativePath || "").replace(/\\/g, "/").split("/").filter(Boolean);
  if (pathParts.length > 0 && /\.json$/i.test(pathParts[pathParts.length - 1])) pathParts.pop();
  return normalizeSaveFolderPath(pathParts.join("/"));
}

// 管理中の一覧と実際に保存済みの場所からライブラリ絞込欄を作ります。
function syncLibraryFolderFilter(items = []) {
  if (!libraryFolderFilter) return;
  const selected = normalizeSaveFolderPath(libraryFolderFilter.value);
  const observed = normalizeSaveFolderList((items || []).map(getLibraryItemFolder).filter(Boolean))
    .filter((folder) => !saveFolders.some((saved) => saved.toLocaleLowerCase("ja-JP") === folder.toLocaleLowerCase("ja-JP")))
    .sort((left, right) => left.localeCompare(right, "ja-JP"));
  const choices = [...saveFolders, ...observed];
  libraryFolderFilter.innerHTML = "";
  const allOption = document.createElement("option");
  allOption.value = "";
  allOption.textContent = "すべてのフォルダ";
  libraryFolderFilter.appendChild(allOption);
  choices.forEach((folder) => {
    const option = document.createElement("option");
    option.value = folder;
    option.textContent = displaySaveFolderPath(folder);
    libraryFolderFilter.appendChild(option);
  });
  libraryFolderFilter.value = choices.includes(selected) ? selected : "";
}

// 保存済み作戦一覧を描画します。
async function renderLibrary(options = {}) {
  // 既存表示を消します。
  libraryList.innerHTML = "";
  // 読込中表示を作ります。
  const loading = document.createElement("div");
  // 読込中表示のクラスを設定します。
  loading.className = "empty-state";
  // 読込中の案内文を設定します。
  loading.textContent = window.OneDriveStorage?.isConnected()
    ? "OneDriveの作戦を確認しています…"
    : isDataFolderMode()
      ? "2_Play_Dataを確認しています…"
      : "保存済み作戦を確認しています…";
  // 一覧へ追加します。
  libraryList.appendChild(loading);
  try {
    // 保存済み作戦を取得します。
    const library = await readLibrary(options);
    // 読込中表示を消します。
    libraryList.innerHTML = "";
    // 最新一覧を保持します。
    lastLibraryItems = library;
    // 保存フォルダ絞込欄を現在の管理一覧と実データへ同期します。
    syncLibraryFolderFilter(library);
    // 検索条件を適用します。
    const query = String(librarySearchInput?.value || "").trim().toLowerCase();
    const folderFilter = String(libraryFolderFilter?.value || "");
    const favoriteOnly = Boolean(libraryFavoriteOnly?.checked);
    const filteredLibrary = library.filter((item) => {
      const haystack = `${item.name || ""} ${item.relativePath || ""} ${(item.tags || []).join(" ")}`.toLowerCase();
      const itemFolder = getLibraryItemFolder(item);
      const matchesFolder = !folderFilter || itemFolder === folderFilter || itemFolder.startsWith(`${folderFilter}/`);
      return (!query || haystack.includes(query)) && matchesFolder && (!favoriteOnly || item.favorite === true);
    });
    // 保存作戦がない場合を処理します。
    if (filteredLibrary.length === 0) {
      // 空表示要素を作ります。
      const empty = document.createElement("div");
      // クラスを設定します。
      empty.className = "empty-state";
      // 案内文を設定します。
      empty.textContent = window.OneDriveStorage?.isConnected()
        ? "OneDriveに保存済み作戦はありません。"
        : isDataFolderMode()
          ? "2_Play_DataにJSONファイルがありません。"
          : "ブラウザー内に保存済み作戦はありません。";
      // 一覧へ追加します。
      libraryList.appendChild(empty);
      // 処理を終了します。
      return;
    }
    // 各保存作戦を表示します。
    filteredLibrary.forEach((item) => {
      // 1件分のカードを作ります。
      const row = document.createElement("div");
      // カードのクラスを設定します。
      row.className = "library-item";
      // 作戦情報領域を作ります。
      const info = document.createElement("div");
      // 作戦名要素を作ります。
      const title = document.createElement("h3");
      // 作戦名を設定します。
      title.textContent = item.name || "名称未設定の作戦";
      // お気に入り表示を作戦名へ加えます。
      if (item.favorite) title.textContent = `★ ${title.textContent}`;
      // タグ表示を作ります。
      const tags = document.createElement("p");
      tags.className = "library-tags";
      tags.textContent = (item.tags || []).map((tag) => `#${tag}`).join(" ");
      // 保存場所要素を作ります。
      const path = document.createElement("p");
      // 保存元に応じた場所を表示します。
      path.textContent = item.source === "onedrive"
        ? `OneDrive / ${item.relativePath}`
        : item.source === "folder"
          ? `2_Play_Data\\${item.relativePath}`
          : item.source === "browser-folder"
            ? item.relativePath
            : "ブラウザー内保存";
      // 更新日時要素を作ります。
      const date = document.createElement("p");
      // 有効な更新日時を表示します。
      date.textContent = item.updatedAt ? new Date(item.updatedAt).toLocaleString("ja-JP") : "更新日時不明";
      // 情報領域へ作戦名を追加します。
      info.appendChild(title);
      // 情報領域へタグを追加します。
      if (tags.textContent) info.appendChild(tags);
      // 情報領域へ保存場所を追加します。
      info.appendChild(path);
      // 情報領域へ日時を追加します。
      info.appendChild(date);
      // 操作領域を作ります。
      const actions = document.createElement("div");
      // 操作領域のクラスを設定します。
      actions.className = "library-item-actions";
      // 読込ボタンを作ります。
      const loadButton = document.createElement("button");
      // ボタン種別を設定します。
      loadButton.type = "button";
      // ボタンのクラスを設定します。
      loadButton.className = "button primary compact";
      // ボタン文字を設定します。
      loadButton.textContent = "開く";
      // 読込処理を登録します。
      loadButton.addEventListener("click", () => loadLibraryItem(item));
      // 削除ボタンを作ります。
      const deleteButton = document.createElement("button");
      // ボタン種別を設定します。
      deleteButton.type = "button";
      // ボタンのクラスを設定します。
      deleteButton.className = "button danger compact";
      // ボタン文字を設定します。
      deleteButton.textContent = "削除";
      // 削除処理を登録します。
      deleteButton.addEventListener("click", () => deleteLibraryItem(item));
      // 操作領域へ読込ボタンを追加します。
      actions.appendChild(loadButton);
      // 操作領域へ削除ボタンを追加します。
      actions.appendChild(deleteButton);
      // カードへ情報領域を追加します。
      row.appendChild(info);
      // カードへ操作領域を追加します。
      row.appendChild(actions);
      // 一覧へカードを追加します。
      libraryList.appendChild(row);
    });
  } catch (error) {
    // エラー内容を記録します。
    console.error("保存済み作戦一覧の読込に失敗しました。", error);
    // 一覧を消します。
    libraryList.innerHTML = "";
    // エラー表示要素を作ります。
    const errorPanel = document.createElement("div");
    // クラスを設定します。
    errorPanel.className = "empty-state";
    // 現在の保存方式に合った案内を表示します。
    errorPanel.textContent = error.message || "保存済み作戦を読み込めませんでした。";
    // 一覧へ追加します。
    libraryList.appendChild(errorPanel);
  }
}

// 保存済み作戦を開きます。
async function loadLibraryItemForUpdateGuard(item) {
  try {
    // 読込対象のスナップショットを保持します。
    let snapshot = item.snapshot;
    // フォルダ保存データの場合はAPIからJSON本体を取得します。
    if (item.source === "onedrive" && (!Array.isArray(snapshot?.steps) || snapshot.steps.length === 0)) {
      const result = await window.OneDriveStorage.load(item);
      snapshot = result?.snapshot ?? result;
      item.snapshot = snapshot;
      upsertLibraryCacheItem(item);
    } else if (item.source === "folder") {
      const result = await requestFolderApi(`/load?file=${encodeURIComponent(item.relativePath)}`);
      snapshot = result.data?.snapshot ?? result.data;
    } else if (item.source === "browser-folder") {
      const result = await window.PlayFolderAccess.load(item);
      snapshot = result?.snapshot ?? result;
    }
    // STEP配列がないデータは不正として扱います。
    if (!Array.isArray(snapshot?.steps) || snapshot.steps.length === 0) {
      // 不正データとして例外にします。
      throw new Error("STEPデータがありません");
    }
    // 現在状態を履歴へ保存します。
    pushUndo();
    // 保存スナップショットを適用します。
    applySnapshot(snapshot);
    // ダイアログを閉じます。
    libraryDialog.close();
    // Canvasサイズを再計算します。
    resizeCanvas();
    // 結果を通知します。
    showToast(`「${item.name}」を開きました`);
  } catch (error) {
    // エラー内容を記録します。
    console.error("保存済み作戦を開けませんでした。", error);
    // 利用者へ通知します。
    window.alert("作戦データを開けませんでした。JSONファイルの内容を確認してください。\n\n" + error.message);
  }
}

// 保存済み作戦を削除します。
async function deleteLibraryItemForUpdateGuard(item) {
  // 削除確認でキャンセルされた場合は終了します。
  const deleteMessage = item.source === "onedrive"
    ? `「${item.name}」の作戦JSONを削除しますか？\n\n関連する動画ファイルは誤削除を防ぐためOneDriveに残します。`
    : `「${item.name}」を削除しますか？`;
  if (!window.confirm(deleteMessage)) {
    // 処理を終了します。
    return;
  }
  try {
    // フォルダ保存データの場合はAPIから削除します。
    if (item.source === "onedrive") {
      await window.OneDriveStorage.remove(item);
      removeLibraryCacheItem(item);
    } else if (item.source === "browser-folder") {
      await window.PlayFolderAccess.remove(item);
    } else if (item.source === "folder") {
      // 相対パスを指定して削除します。
      await requestFolderApi("/delete", {
        // 削除操作をPOSTで送ります。
        method: "POST",
        // JSON本文であることを指定します。
        headers: { "Content-Type": "application/json" },
        // 対象ファイルを送ります。
        body: JSON.stringify({ file: item.relativePath })
      });
    } else {
      // 対象以外を残します。
      const nextLibrary = readLocalLibrary().filter((savedItem) => savedItem.id !== item.id);
      // 更新した一覧をブラウザーへ保存します。
      localStorage.setItem(LIBRARY_KEY, JSON.stringify(nextLibrary));
    }
    // 一覧を再描画します。
    await renderLibrary({ cacheOnly: item.source === "onedrive" });
    // 結果を通知します。
    showToast(item.source === "onedrive"
      ? "作戦JSONを削除しました（関連動画はOneDriveに残しています）"
      : "保存済み作戦を削除しました");
  } catch (error) {
    // エラー内容を記録します。
    console.error("保存済み作戦を削除できませんでした。", error);
    // 利用者へ通知します。
    window.alert("作戦データを削除できませんでした。\n\n" + error.message);
  }
}

// 作業中状態を自動保存します。
function autosave() {
  if (layoutDraft) return;
  try {
    // 現在スナップショットを保存します。
    localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(createSnapshot()));
    autosaveWarningShown = false;
  } catch (error) {
    console.warn("自動保存容量を超えました。", error);
    if (!autosaveWarningShown) {
      autosaveWarningShown = true;
      showToast("画像が多いため自動保存容量を超えました。JSON保存をご利用ください");
    }
  }
}

// 旧版の未編集初期配置が自動保存されているか確認します。
function isLegacyDefaultAutosave(snapshot) {
  // v23以前の半面・1STEP・新規作戦だけを移行対象にします。
  if (Number(snapshot?.schemaVersion ?? 1) > 11 || snapshot?.playName !== "新しい作戦" || snapshot?.courtMode !== "half" || snapshot?.steps?.length !== 1) {
    return false;
  }
  // 初期STEP以外の編集内容がある場合は利用者の作戦として維持します。
  const step = snapshot.steps[0];
  if (String(step?.note ?? "").trim() || (step?.lines?.length ?? 0) > 0 || (step?.cones?.length ?? 0) > 0 || (step?.texts?.length ?? 0) > 0) {
    return false;
  }
  // v22までの初期選手配置を定義します。
  const expectedPlayers = [
    ["o1", "offense", 0.5, 0.78],
    ["o2", "offense", 0.24, 0.65],
    ["o3", "offense", 0.76, 0.65],
    ["o4", "offense", 0.35, 0.36],
    ["o5", "offense", 0.65, 0.36],
    ["d1", "defense", 0.5, 0.66],
    ["d2", "defense", 0.27, 0.54],
    ["d3", "defense", 0.73, 0.54],
    ["d4", "defense", 0.39, 0.27],
    ["d5", "defense", 0.61, 0.27]
  ];
  // 選手数と各選手のID・陣営・初期座標がすべて一致する場合だけ初期配置と判定します。
  const players = Array.isArray(step.players) ? step.players : [];
  return players.length === expectedPlayers.length && expectedPlayers.every(([id, side, xRatio, yRatio]) => players.some((player) => (
    player.id === id
    && player.side === side
    && Math.abs(Number(player.x) - HALF_COURT.width * xRatio) < 1
    && Math.abs(Number(player.y) - HALF_COURT.height * yRatio) < 1
  )));
}

// 自動保存状態を復元します。
function restoreAutosave() {
  // 自動保存文字列を取得します。
  const raw = localStorage.getItem(AUTOSAVE_KEY);
  // 自動保存がない場合は終了します。
  if (!raw) {
    return;
  }
  // JSON変換を試します。
  try {
    // スナップショットを取得します。
    const snapshot = JSON.parse(raw);
    // v22までの未編集初期配置なら、新しい初期仕様に合わせてディフェンスだけを外します。
    if (isLegacyDefaultAutosave(snapshot)) {
      snapshot.steps[0].players = snapshot.steps[0].players.filter((player) => player.side !== "defense");
    }
    // STEPデータがある場合だけ適用します。
    if (Array.isArray(snapshot.steps) && snapshot.steps.length > 0) {
      // 状態へ適用します。
      applySnapshot(snapshot);
      // OneDrive同期時も読込中作戦の保存先を勝手に変えないよう記録します。
      autosaveStateRestored = true;
    }
  } catch (error) {
    // 復元失敗をコンソールへ記録します。
    console.error("自動保存の復元に失敗しました。", error);
  }
}

// 画面要素を状態へ同期します。
function syncInterface(save = true) {
  // 作戦名入力欄を同期します。
  if (playNameInput.value !== state.playName && document.activeElement !== playNameInput) {
    playNameInput.value = state.playName;
  }
  // 通常画面と最大表示設定のコート切替ボタンを同期します。
  document.querySelectorAll("[data-court-mode]").forEach((button) => {
    const active = button.dataset.courtMode === state.courtMode;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  // 通常表示と最大表示の回転ボタンへ現在方向を同期します。
  [rotateCourtButton, focusRotateCourtButton].forEach((button) => {
    if (!button) return;
    const rotation = normalizeCourtRotation(state.courtRotation);
    const rotated = rotation !== 0;
    button.classList.toggle("rotation-active", rotated);
    button.setAttribute("aria-pressed", String(rotated));
    button.setAttribute("aria-label", `コートを90度回転（現在: ${getCourtDirectionLabel(rotation)}）`);
    button.title = `コートと全STEPを時計回りに90度回転（現在: ${getCourtDirectionLabel(rotation)}）`;
  });
  // STEP一覧を更新します。
  renderStepList();
  // 最大表示用STEP一覧を更新します。
  renderFocusStepList();
  // 現在STEPの選手番号ボタンを更新します。
  renderPlayerNumberGrids();
  // 現在STEPのコーン数を更新します。
  renderConeCounts();
  // 現在STEPの動作順一覧を更新します。
  renderActionOrderList();
  // 移動線表示スイッチを同期します。
  showMovementLinesToggle.checked = state.showMovementLines;
  // 最大表示中の表示切替を薄いアイコンを含めて同期します。
  syncFocusVisibility();
  // 最大表示中の再生設定を同期します。
  syncFocusPlaybackSettings();
  // 色ボタンを選択状態へ同期します。
  setLineColor(state.activeLineColor);
  // テキストのフォント選択欄を同期します。
  syncTextFontSelectors();
  // テキストの縁取り設定を同期します。
  syncTextOutlineButtons();
  // 移動速度設定を同期します。
  movementSpeedRange.value = String(normalizeSpeed(state.movementSpeed));
  // 移動速度の数値を同期します。
  movementSpeedValue.textContent = `${normalizeSpeed(state.movementSpeed).toFixed(2)}×`;
  // 連続再生速度設定を同期します。
  playbackSpeedRange.value = String(normalizeSpeed(state.playbackSpeed));
  // 連続再生速度の数値を同期します。
  playbackSpeedValue.textContent = `${normalizeSpeed(state.playbackSpeed).toFixed(2)}×`;
  // 選手サイズボタンを選択状態へ同期します。
  document.querySelectorAll("[data-player-size]").forEach((button) => {
    // 現在サイズと一致するボタンだけactiveにします。
    button.classList.toggle("active", button.dataset.playerSize === normalizePlayerSize(state.playerSize));
  });
  // ボールサイズボタンを選択状態へ同期します。
  document.querySelectorAll("[data-ball-size]").forEach((button) => {
    button.classList.toggle("active", button.dataset.ballSize === normalizeBallSize(state.ballSize));
  });
  // 現在STEPを取得します。
  const step = getActiveStep();
  // メモ入力欄を同期します。
  if (stepNoteInput) {
    stepNoteInput.value = step?.note ?? "";
  }
  // STEP削除ボタンを制御します。
  document.getElementById("deleteStepButton").disabled = state.steps.length <= 1;
  document.getElementById("focusDeleteStepButton").disabled = state.steps.length <= 1;
  // 履歴ボタンを更新します。
  updateHistoryButtons();
  // Canvasを再描画します。
  render();
  // 指定されている場合は自動保存します。
  if (save) {
    autosave();
  }
}

// 履歴ボタンの有効状態を更新します。
function updateHistoryButtons() {
  // 元に戻す操作が無効か判定します。
  const undoDisabled = undoStack.length === 0;
  // やり直し操作が無効か判定します。
  const redoDisabled = redoStack.length === 0;
  // 通常表示の元に戻すボタンを切り替えます。
  document.getElementById("undoButton").disabled = undoDisabled;
  // 通常表示のやり直しボタンを切り替えます。
  document.getElementById("redoButton").disabled = redoDisabled;
  // 最大表示の元に戻すボタンを切り替えます。
  focusUndoButton.disabled = undoDisabled;
  // 最大表示のやり直しボタンを切り替えます。
  focusRedoButton.disabled = redoDisabled;
}

// 一時メッセージを表示します。
function showToast(message) {
  // 既存タイマーを解除します。
  window.clearTimeout(toastTimer);
  // メッセージを設定します。
  toast.textContent = message;
  // 表示クラスを付けます。
  toast.classList.add("show");
  // 一定時間後に非表示にします。
  toastTimer = window.setTimeout(() => {
    // 表示クラスを外します。
    toast.classList.remove("show");
  }, 1900);
}

// Escapeで未確定の描画を捨て、ドラッグは開始前の状態へ戻します。
function cancelCanvasOperation() {
  const before = dragSession?.moved ? dragSession.before : null;
  const pointerId = dragSession?.pointerId ?? drawSession?.pointerId;
  dragSession = null;
  drawSession = null;
  if (pointerId !== undefined && canvas.hasPointerCapture(pointerId)) canvas.releasePointerCapture(pointerId);
  if (before) applySnapshot(before);
  render();
}

// 消去ツールとDeleteの両方で同じ履歴付き削除処理を使います。
function deleteCanvasObject(target) {
  if (!target) return;
  const step = getActiveStep();
  if (target.type === "player") {
    const player = step.players.find((item) => item.id === target.id);
    if (player) togglePlayerNumber(player.side, player.label);
  } else if (target.type === "ball") {
    adjustBallCount(-1, target.id);
  } else {
    const collection = { text: "texts", media: "media", cone: "cones", line: "lines" }[target.type];
    const item = collection && step[collection].find((item) => item.id === target.id);
    if (!item) return;
    const label = { text: "テキスト", media: item.type === "video" ? "動画" : "画像", cone: "コーン", line: "線" }[target.type];
    commitMutation(() => { step[collection] = step[collection].filter((item) => item.id !== target.id); });
    showToast(`${label}を削除しました`);
  }
  selectedCanvasItem = null;
  render();
}

function isShortcutInput(element) {
  return Boolean(element?.isContentEditable
    || element?.closest?.("input, textarea, select, [role='textbox'], [contenteditable=''], [contenteditable='true'], [contenteditable='plaintext-only']"));
}

function toggleShortcutGuide() {
  const guide = document.getElementById("shortcutGuide");
  guide.hidden = !guide.hidden;
  document.getElementById("shortcutGuideButton").setAttribute("aria-expanded", String(!guide.hidden));
}

// キーボード操作はこの一つのリスナーに集約し、既存処理を呼び出します。
function handleKeyDown(event) {
  if (event.defaultPrevented || event.isComposing || shortcutCompositionActive || event.keyCode === 229) return;
  if (isShortcutInput(document.activeElement) || (event.composedPath?.() ?? [event.target]).some(isShortcutInput)) return;
  // 初回ガイド・保存先・文字入力・接続設定を含むダイアログを優先します。
  if (document.querySelector("dialog[open], [aria-modal='true']")) return;
  if (event.altKey || (event.ctrlKey && event.metaKey) || event.getModifierState?.("AltGraph")) return;
  const key = event.key.toLowerCase();
  const command = event.ctrlKey || event.metaKey;
  let action = null;
  if (command) {
    if (key === "z") action = event.shiftKey ? redo : undo;
    else if (key === "y" && !event.shiftKey) action = redo;
    else if (key === "s" && !event.shiftKey) action = savePlayToLibrary;
  } else if (key === "?") {
    action = toggleShortcutGuide;
  } else if ((key === "arrowdown" || key === "arrowup") && !event.shiftKey) {
    action = () => stepPlaybackByKeyboard(key === "arrowdown");
  } else if (key === "arrowright" || key === "arrowleft") {
    action = () => {
      const index = state.steps.findIndex((step) => step.id === state.activeStepId);
      const next = event.shiftKey ? (key === "arrowright" ? state.steps.length - 1 : 0)
        : Math.max(0, Math.min(state.steps.length - 1, index + (key === "arrowright" ? 1 : -1)));
      selectStep(state.steps[next].id);
    };
  } else if (key === "+" || (key === "-" && !event.shiftKey)) {
    action = () => {
      playbackSpeedRange.value = String(normalizeSpeed(state.playbackSpeed + (key === "+" ? 0.25 : -0.25)));
      playbackSpeedRange.dispatchEvent(new Event("input"));
      showToast(`再生速度 ${state.playbackSpeed.toFixed(2)}×`);
    };
  } else if (!event.shiftKey || /^[vmdpstrc]$/.test(key)) {
    const keyMap = { v: "select", m: "move", d: "dribbleFree", p: "pass", s: "screenFree", t: "text",
      "1": "select", "2": "move", "3": "pass", "4": "dribbleFree", "5": "dribbleStraight",
      "6": "screenFree", "7": "screenStraight", "8": "free", "9": "erase", "0": "text" };
    if (keyMap[key]) action = () => {
      if (playbackTimer) stopPlayback(false);
      setTool(keyMap[key]);
      render();
      showToast(`${TOOL_LABELS[keyMap[key]]}に切り替えました`);
    };
    else if (key === " ") action = togglePlaybackPause;
    else if (key === "r") action = () => { stopPlayback(false); selectStep(state.steps[0].id); playSteps(); };
    else if (key === "c") action = () => setCoachingMode(!isCoachingMode);
    else if (key === "delete" || key === "backspace") action = () => { if (!playbackTimer) deleteCanvasObject(selectedCanvasItem); };
    else if (key === "escape") action = () => {
      document.getElementById("shortcutGuide").hidden = true;
      document.getElementById("shortcutGuideButton").setAttribute("aria-expanded", "false");
      stopPlayback(false);
      cancelCanvasOperation();
      selectedCanvasItem = null;
      setTool("select");
      render();
    };
  }
  if (!action) return;
  // 長押しでもブラウザーのスクロールやボタンのSpaceクリックを抑止します。
  event.preventDefault();
  if (event.repeat || activeVideoRecorder) return;
  if ((dragSession || drawSession) && key !== "escape" && key !== "c") return;
  if (command && playbackTimer) stopPlayback(false);
  action();
}

// ツールボタンへイベントを登録します。
document.querySelectorAll("[data-tool]").forEach((button) => {
  // クリック時に対応ツールへ切り替えます。
  button.addEventListener("click", () => setTool(button.dataset.tool));
});

// 線色ボタンへイベントを登録します。
document.querySelectorAll("[data-line-color]").forEach((button) => {
  // クリック時に対応色へ切り替えます。
  button.addEventListener("click", () => setLineColor(button.dataset.lineColor, true));
});

// 通常表示と最大表示のフォント選択欄へイベントを登録します。
document.querySelectorAll("[data-text-font-select]").forEach((select) => {
  select.addEventListener("change", () => setTextFont(select.value));
});

// 通常表示と最大表示の文字縁取りボタンへイベントを登録します。
document.querySelectorAll("[data-text-outline]").forEach((button) => {
  button.addEventListener("click", () => setTextOutline(button.dataset.textOutline));
});

// 選手サイズボタンへイベントを登録します。
document.querySelectorAll("[data-player-size]").forEach((button) => {
  // クリック時に対応する選手サイズへ切り替えます。
  button.addEventListener("click", () => setPlayerSize(button.dataset.playerSize));
});

// ボールサイズボタンへイベントを登録します。
document.querySelectorAll("[data-ball-size]").forEach((button) => {
  button.addEventListener("click", () => setBallSize(button.dataset.ballSize));
});

// 通常表示・最大表示の素材取込ボタンを共通登録します。
document.querySelectorAll("[data-import-media]").forEach((button) => {
  button.addEventListener("click", () => {
    if (button.dataset.importMedia === "video") {
      videoImportInput?.click();
    } else {
      imageImportInput?.click();
    }
  });
});
imageImportInput?.addEventListener("change", (event) => importMediaFile(event, "image"));
videoImportInput?.addEventListener("change", (event) => importMediaFile(event, "video"));

// 簡易人数の増減ボタンへイベントを登録します。
document.querySelectorAll("[data-player-count-change]").forEach((button) => {
  button.addEventListener("click", () => {
    adjustPlayerCount(button.dataset.playerCountSide, Number(button.dataset.playerCountChange));
  });
});

// ボール数の増減ボタンへイベントを登録します。
document.querySelectorAll("[data-ball-count-change]").forEach((button) => {
  button.addEventListener("click", () => adjustBallCount(Number(button.dataset.ballCountChange)));
});

// 全番号選択欄の開閉ボタンを登録します。
playerNumberDetailsToggle.addEventListener("click", () => {
  setPlayerNumberDetailsVisible(!playerNumberDetailsVisible);
});
focusPlayerNumberDetailsToggle?.addEventListener("click", () => {
  setPlayerNumberDetailsVisible(!playerNumberDetailsVisible);
});

// コーン追加ボタンへイベントを登録します。
document.querySelectorAll("[data-add-cone]").forEach((button) => {
  // クリック時に指定色のコーンを追加します。
  button.addEventListener("click", () => addCone(button.dataset.addCone));
});

// 移動速度変更を状態へ反映します。
movementSpeedRange.addEventListener("input", () => {
  // スライダー値を補正して保存します。
  state.movementSpeed = normalizeSpeed(movementSpeedRange.value);
  // 現在値を表示します。
  movementSpeedValue.textContent = `${state.movementSpeed.toFixed(2)}×`;
  // 最大表示側も同期します。
  syncFocusPlaybackSettings();
  // 設定を自動保存します。
  autosave();
});

// 連続再生速度変更を状態へ反映します。
playbackSpeedRange.addEventListener("input", () => {
  // スライダー値を補正して保存します。
  state.playbackSpeed = normalizeSpeed(playbackSpeedRange.value);
  // 現在値を表示します。
  playbackSpeedValue.textContent = `${state.playbackSpeed.toFixed(2)}×`;
  // 最大表示側も同期します。
  syncFocusPlaybackSettings();
  // 設定を自動保存します。
  autosave();
});

// CanvasのPointer押下イベントを登録します。
canvas.addEventListener("pointerdown", handlePointerDown);
// CanvasのPointer移動イベントを登録します。
canvas.addEventListener("pointermove", handlePointerMove);
// CanvasのPointer終了イベントを登録します。
canvas.addEventListener("pointerup", handlePointerUp);
// CanvasのPointer取消イベントを登録します。
canvas.addEventListener("pointercancel", handlePointerUp);
// Canvasのダブルクリックでテキスト編集を登録します。
canvas.addEventListener("dblclick", handleCanvasDoubleClick);
// ウィンドウサイズ変更時にCanvasを再調整します。
let focusResizeFrame = 0; // 回転途中に連続する再配置をまとめる。
function scheduleCourtResize() { // 開閉・回転・表示領域変更を共通処理に渡す。
  if (!isFocusMode) return resizeCanvas(); // 通常画面の従来の再計算を維持する。
  if (focusResizeFrame) return; // 同じ描画フレームでの複数の通知をまとめる。
  focusResizeFrame = requestAnimationFrame(() => { // レイアウト確定後の寸法を読む。
    focusResizeFrame = 0; // 次の再配置を許可する。
    if (isFocusMode && canvasShell.clientWidth && canvasShell.clientHeight) resizeCanvas(); // 非表示のタブや遷移中のゼロ寸法を除く。
  }); // 再描画を終える。
} // 寸法変更を処理した。
window.addEventListener("resize", scheduleCourtResize); // 端末とアプリの表示枠の切替に追随する。
const focusBoundsChanged = () => { if (isFocusMode) scheduleCourtResize(); }; // 拡大中に限り追加の変化を受け取る。
window.visualViewport?.addEventListener("resize", focusBoundsChanged); // 回転後の可視領域の確定にも追随する。
if (typeof ResizeObserver === "function") new ResizeObserver(focusBoundsChanged).observe(canvasShell); // タブと安全余白の変更だけでも描画座標を補正する。
// キーボード操作を登録します。
window.addEventListener("keydown", handleKeyDown);
window.addEventListener("compositionstart", () => { shortcutCompositionActive = true; });
window.addEventListener("compositionend", () => { shortcutCompositionActive = false; });
window.addEventListener("blur", () => { shortcutCompositionActive = false; });
document.getElementById("shortcutGuideButton")?.addEventListener("click", toggleShortcutGuide);
document.getElementById("closeShortcutGuideButton")?.addEventListener("click", toggleShortcutGuide);

// 通常画面と最大表示設定のコート切替ボタンを登録します。
document.querySelectorAll("[data-court-mode]").forEach((button) => {
  button.addEventListener("click", () => changeCourtMode(button.dataset.courtMode));
});
// 元に戻すボタンを登録します。
document.getElementById("undoButton").addEventListener("click", undo);
// やり直しボタンを登録します。
document.getElementById("redoButton").addEventListener("click", redo);
// 線消去ボタンを登録します。
document.getElementById("clearLinesButton").addEventListener("click", clearLines);
// コート最大化ボタンを登録します。
document.getElementById("maximizeCourtButton").addEventListener("click", () => setFocusMode(true));
// 通常表示のコート回転ボタンを登録します。
rotateCourtButton?.addEventListener("click", rotateCourtAndPlay);
// 最大表示終了ボタンを登録します。
document.getElementById("exitFocusButton").addEventListener("click", () => isCoachingMode ? setCoachingMode(false) : setFocusMode(false));
// 最大表示のコート回転ボタンを登録します。
focusRotateCourtButton?.addEventListener("click", rotateCourtAndPlay);
// 最大表示用の再生ボタンを登録します。
focusPlayButton.addEventListener("click", playSteps);
// 最大表示用の一つ前ボタンを登録します。
focusPreviousFrameButton.addEventListener("click", stepPlaybackBackward);
// 最大表示用の次へボタンを登録します。
focusNextFrameButton.addEventListener("click", stepPlaybackForward);
// 最大表示中のSTEP複製を登録します。
document.getElementById("focusDuplicateStepButton")?.addEventListener("click", requestStepDuplication);
// 最大表示中のSTEP前後移動を登録します。
document.getElementById("focusMoveStepBackwardButton")?.addEventListener("click", () => moveActiveStep(-1));
document.getElementById("focusMoveStepForwardButton")?.addEventListener("click", () => moveActiveStep(1));
// 最大表示中のSTEP一覧表示切替を登録します。
focusStepsVisibilityButton.addEventListener("click", () => {
  state.focusShowSteps = !state.focusShowSteps;
  syncFocusVisibility();
});
// 最大表示中の編集ツール開閉ボタンを登録します。
focusEditorToggleButton.addEventListener("click", () => setFocusEditorOpen(!isFocusEditorOpen));
// 最大表示中の再生設定パネル開閉を登録します。
focusPlaybackSettingsButton?.addEventListener("click", () => setFocusPlaybackSettingsOpen(!isFocusPlaybackSettingsOpen));
// 最大表示中の移動速度変更を登録します。
focusMovementSpeedRange?.addEventListener("input", () => {
  state.movementSpeed = normalizeSpeed(focusMovementSpeedRange.value);
  movementSpeedRange.value = String(state.movementSpeed);
  movementSpeedValue.textContent = `${state.movementSpeed.toFixed(2)}×`;
  syncFocusPlaybackSettings();
  autosave();
});
// 最大表示中の連続再生速度変更を登録します。
focusPlaybackSpeedRange?.addEventListener("input", () => {
  state.playbackSpeed = normalizeSpeed(focusPlaybackSpeedRange.value);
  playbackSpeedRange.value = String(state.playbackSpeed);
  playbackSpeedValue.textContent = `${state.playbackSpeed.toFixed(2)}×`;
  syncFocusPlaybackSettings();
  autosave();
});
// 最大表示中の移動線表示切替を登録します。
focusShowMovementLinesToggle?.addEventListener("change", () => {
  state.showMovementLines = focusShowMovementLinesToggle.checked;
  showMovementLinesToggle.checked = state.showMovementLines;
  render();
  autosave();
});
// 最大表示中の動作順初期化を登録します。
focusResetActionOrderButton?.addEventListener("click", resetActionOrders);
// 最大表示中の元に戻すボタンを登録します。
focusUndoButton.addEventListener("click", undo);
// 最大表示中のやり直しボタンを登録します。
focusRedoButton.addEventListener("click", redo);
// 初期化ボタンを登録します。
document.getElementById("resetButton").addEventListener("click", () => resetBoard());
// STEP追加ボタンを登録します。
document.getElementById("addStepButton").addEventListener("click", requestStepDuplication);
// 現在STEPの前後移動を登録します。
document.getElementById("moveStepBackwardButton")?.addEventListener("click", () => moveActiveStep(-1));
document.getElementById("moveStepForwardButton")?.addEventListener("click", () => moveActiveStep(1));
// STEP削除ボタンを登録します。
document.getElementById("deleteStepButton").addEventListener("click", deleteStep);
document.getElementById("focusDeleteStepButton").addEventListener("click", deleteStep);
// 一つ前の動作ボタンを登録します。
previousFrameButton.addEventListener("click", stepPlaybackBackward);
// 次の動作ボタンを登録します。
nextFrameButton.addEventListener("click", stepPlaybackForward);
// STEP連続再生ボタンを登録します。
document.getElementById("playStepsButton").addEventListener("click", playSteps);
// 動作順初期化ボタンを登録します。
resetActionOrderButton.addEventListener("click", resetActionOrders);
// JSON書出しボタンを登録します。
document.getElementById("exportJsonButton").addEventListener("click", exportJson);
// JSON読込ボタンを登録します。
document.getElementById("importJsonButton").addEventListener("click", () => importJsonInput.click());
// JSONファイル選択時の読込処理を登録します。
importJsonInput.addEventListener("change", importJson);
// PNG出力ボタンを登録します。
document.getElementById("exportButton").addEventListener("click", exportPng);
// 連続再生の動画出力ボタンを登録します。
exportVideoButton?.addEventListener("click", exportPlaybackVideo);
// OneDrive設定を開くボタンを登録します。
document.getElementById("closeOneDriveButton")?.addEventListener("click", () => oneDriveDialog.close());
// 歯車アイコンからアプリ設定を開閉します。
settingsButton?.addEventListener("click", openAppSettings);
document.getElementById("closeSettingsButton")?.addEventListener("click", () => settingsDialog.close());

// 詳細設定から明示的に選んだ場合だけクライアントID入力欄を表示します。
changeOneDriveClientIdButton?.addEventListener("click", () => {
  oneDriveClientIdEditor.hidden = false;
  oneDriveClientIdInput.value = window.OneDriveStorage?.status?.().clientId || "";
  oneDriveClientIdInput.focus();
  oneDriveClientIdInput.select();
});

document.getElementById("cancelOneDriveClientIdButton")?.addEventListener("click", () => {
  oneDriveClientIdInput.value = "";
  oneDriveClientIdEditor.hidden = true;
});

// Microsoft EntraのクライアントIDを確認後、この端末の上書き値として保存します。
document.getElementById("saveOneDriveClientIdButton")?.addEventListener("click", () => {
  try {
    const nextClientId = oneDriveClientIdInput.value.trim();
    if (!window.confirm("Microsoft EntraのクライアントIDを変更します。\n\n誤ったクライアントIDを設定すると、OneDriveへ接続できなくなる可能性があります。\n\n変更してもよろしいですか？")) return;
    window.OneDriveStorage.setClientId(nextClientId);
    window.alert("クライアントIDを変更しました。OneDriveへの再接続が必要な場合があります。ページを再読み込みします。");
    window.location.reload();
  } catch (error) {
    console.error("クライアントIDを変更できませんでした。", error);
    window.alert(error?.message || "クライアントIDを変更できませんでした。");
  }
});

// 端末に保存した上書き値を削除し、配布版の既定クライアントIDへ戻します。
resetOneDriveClientIdButton?.addEventListener("click", () => {
  if (!window.confirm("クライアントIDをアプリの既定値へ戻します。\n\n現在のOneDrive接続をやり直す必要がある場合があります。\n\n既定値へ戻してもよろしいですか？")) return;
  try {
    window.OneDriveStorage.clearClientIdOverride();
    window.alert("クライアントIDを既定値へ戻しました。ページを再読み込みします。");
    window.location.reload();
  } catch (error) {
    console.error("クライアントIDを既定値へ戻せませんでした。", error);
    window.alert("クライアントIDを既定値へ戻せませんでした。ブラウザーの保存設定を確認してください。");
  }
});

// リダイレクトURIをクリップボードへコピーします。
document.getElementById("copyOneDriveRedirectButton")?.addEventListener("click", async () => {
  const value = oneDriveRedirectUriInput.value;
  try {
    await navigator.clipboard.writeText(value);
  } catch {
    oneDriveRedirectUriInput.select();
    document.execCommand("copy");
  }
  showToast("リダイレクトURIをコピーしました");
});


bulkBackupButton?.addEventListener("click", runBulkBackup);
bulkRestoreButton?.addEventListener("click", () => {
  if (!requireOneDriveForBulkTransfer() || bulkTransferInProgress) return;
  bulkRestoreInput.click();
});
bulkRestoreInput?.addEventListener("change", restoreBackupFile);

termsAcceptCheckbox?.addEventListener("change", () => {
  acceptTermsButton.disabled = !termsAcceptCheckbox.checked;
});

acceptTermsButton?.addEventListener("click", () => {
  if (!termsAcceptCheckbox.checked) return;
  localStorage.setItem(TERMS_STORAGE_KEY, JSON.stringify({
    version: TERMS_VERSION,
    acceptedAt: new Date().toISOString(),
    ...(!NATIVE_CANVAS_TERMS ? { instagramFollowed: Boolean(instagramFollowedCheckbox.checked) } : {})
  }));
  termsRequired = false;
  termsDialog.close();
  updateTermsAgreementDisplay();
  if (!hasCompletedGuide()) openGuide();
  else showToast("利用規約への同意を保存しました");
});

document.getElementById("openTermsButton")?.addEventListener("click", () => openTermsDialog(false));
closeTermsButton?.addEventListener("click", () => {
  if (!termsRequired) termsDialog.close();
});
termsDialog?.addEventListener("cancel", (event) => {
  if (termsRequired) event.preventDefault();
});

document.getElementById("openGuideButton")?.addEventListener("click", openGuide);
guidePreviousButton?.addEventListener("click", () => {
  guidePageIndex = Math.max(0, guidePageIndex - 1);
  renderGuidePage();
});
guideNextButton?.addEventListener("click", () => {
  guidePageIndex = Math.min(GUIDE_PAGES.length - 1, guidePageIndex + 1);
  renderGuidePage();
});
guideFinishButton?.addEventListener("click", () => completeGuide(false));
document.getElementById("guideSkipButton")?.addEventListener("click", () => completeGuide(true));
document.getElementById("closeGuideButton")?.addEventListener("click", () => completeGuide(true));
guideDialog?.addEventListener("cancel", (event) => {
  event.preventDefault();
  completeGuide(true);
});


if (refreshLibraryButton) refreshLibraryButton.addEventListener("click", () => renderLibrary({ forceRefresh: true }));
// 検索・フォルダ・お気に入り切替は先読み済み一覧だけを絞り込み、OneDriveへ再通信しません。
if (librarySearchInput) librarySearchInput.addEventListener("input", () => renderLibrary({ cacheOnly: true }));
if (libraryFolderFilter) libraryFolderFilter.addEventListener("change", () => renderLibrary({ cacheOnly: true }));
if (libraryFavoriteOnly) libraryFavoriteOnly.addEventListener("change", () => renderLibrary({ cacheOnly: true }));
if (playFolderInput) playFolderInput.addEventListener("change", () => { state.libraryMeta = {...(state.libraryMeta||{}), folder: playFolderInput.value}; autosave(); });
manageSaveFoldersButton?.addEventListener("click", openSaveFolderManager);
document.getElementById("closeSaveFolderManagerButton")?.addEventListener("click", () => saveFolderManagerDialog.close());
addSaveFolderButton?.addEventListener("click", addSaveFolder);
newSaveFolderInput?.addEventListener("keydown", (event) => {
  if (event.key === "Enter") addSaveFolder();
});
restoreDefaultSaveFoldersButton?.addEventListener("click", restoreDefaultSaveFolders);
saveFolderManagerDialog?.addEventListener("click", (event) => {
  if (event.target === saveFolderManagerDialog) saveFolderManagerDialog.close();
});
if (playTagsInput) playTagsInput.addEventListener("change", () => { state.libraryMeta = {...(state.libraryMeta||{}), tags: playTagsInput.value.split(",").map((tag)=>tag.trim()).filter(Boolean)}; autosave(); });
if (playFavoriteInput) playFavoriteInput.addEventListener("change", () => {
  state.libraryMeta = { ...(state.libraryMeta || {}), favorite: playFavoriteInput.checked };
  syncFavoriteHint();
  autosave();
});
mobileLayoutButton?.addEventListener("click", () => setMobileLayout(!mobileLayoutEnabled));
window.addEventListener("load", async () => {
  await window.PlayFolderAccess?.restore();
  window.OneDriveStorage?.onStatusChange(updateOneDriveInterface);
  try {
    await window.OneDriveStorage?.init();
  } catch (error) {
    console.error("OneDriveの初期化に失敗しました。", error);
  }
  updateOneDriveInterface();
  await syncSaveFoldersFromOneDrive();
  // 起動直後に端末キャッシュを復元し、OneDriveの変更分だけをバックグラウンドで先読みします。
  if (window.OneDriveStorage?.isConnected()) {
    await hydrateLibraryCache();
    void preloadOneDriveLibrary().then(() => {
      if (libraryDialog.open) void renderLibrary({ cacheOnly: true });
    }).catch((error) => console.warn("OneDrive作戦の起動時先読みに失敗しました。", error));
  }
  initializeFirstRunExperience();
});
document.getElementById("savePlayButton").addEventListener("click", savePlayToLibrary);
// 作戦読込ボタンを登録します。
document.getElementById("openLibraryButton").addEventListener("click", openLibrary);
// ライブラリを閉じるボタンを登録します。
document.getElementById("closeLibraryButton").addEventListener("click", () => libraryDialog.close());

// 移動線表示の変更を状態へ反映します。
showMovementLinesToggle.addEventListener("change", () => {
  // 設定値を状態へ保存します。
  state.showMovementLines = showMovementLinesToggle.checked;
  // 最大表示側へ同期します。
  syncFocusPlaybackSettings();
  // 画面を再描画します。
  render();
  // 設定を自動保存します。
  autosave();
});

// Escなどでブラウザー全画面が解除された場合を同期します。
document.addEventListener("fullscreenchange", () => {
  // 全画面要素がなくなり最大表示中なら通常表示へ戻します。
  if (!document.fullscreenElement && isFocusMode && !isCoachingMode) {
    // 状態だけを通常表示へ戻します。
    isFocusMode = false;
    // 最大表示クラスを外します。
    document.body.classList.remove("board-focus");
    // 最大表示用の編集パネルも閉じます。
    setFocusEditorOpen(false);
    // 最大表示用の再生設定パネルも閉じます。
    setFocusPlaybackSettingsOpen(false);
    // レイアウト反映後にCanvasを再計算します。
    window.setTimeout(resizeCanvas, 40);
  }
});

// 作戦名変更を状態へ反映します。
playNameInput.addEventListener("input", () => {
  // 入力値を状態へ保存します。
  state.playName = playNameInput.value;
  // 自動保存します。
  autosave();
});

// STEPメモ変更を状態へ反映します。
stepNoteInput?.addEventListener("input", () => {
  // 現在のSTEPを取得します。
  const step = getActiveStep();
  // STEPがある場合はメモを保存します。
  if (step) {
    // 入力値をSTEPへ反映します。
    step.note = stepNoteInput.value;
    // 自動保存します。
    autosave();
  }
});

// ダイアログ外側クリックで閉じます。
libraryDialog.addEventListener("click", (event) => {
  // ダイアログ自身がクリックされた場合だけ閉じます。
  if (event.target === libraryDialog) {
    // ダイアログを閉じます。
    libraryDialog.close();
  }
});

// OneDrive設定ダイアログの外側クリックで閉じます。
oneDriveDialog?.addEventListener("click", (event) => {
  if (event.target === oneDriveDialog) {
    oneDriveDialog.close();
  }
});

// ローカルフォルダ連携では古いキャッシュを避けるためService Workerを使用しません。

// 保存設定または端末特性に合わせて初回レイアウトを決めます。
setMobileLayout(getInitialMobileLayout(), false);
// お気に入りアイコンの初回ヒントを設定します。
syncFavoriteHint();
// 利用者が編集した保存フォルダ一覧を初回選択欄へ反映します。
renderSaveFolderOptions(state.libraryMeta.folder);
renderSaveFolderManager();
syncLibraryFolderFilter([]);
// 自動保存状態を復元します。
restoreAutosave();
// 初期ツールを設定します。
setTool(state.activeTool);
// 画面を同期します。
syncInterface(false);
// 初回Canvasサイズを設定します。
requestAnimationFrame(resizeCanvas);
// アプリの初期化が完了したことをHTML側へ通知します。
document.documentElement.dataset.appReady = "true";

// Update protection uses the existing autosave and save operations. No data migration.
let zeroOneUpdateBusy=0;
async function savePlayToLibrary(...args){zeroOneUpdateBusy++;try{return await savePlayToLibraryForUpdateGuard(...args);}finally{zeroOneUpdateBusy--;}}
async function importMediaFile(...args){zeroOneUpdateBusy++;try{return await importMediaFileForUpdateGuard(...args);}finally{zeroOneUpdateBusy--;}}
async function importJson(...args){zeroOneUpdateBusy++;try{return await importJsonForUpdateGuard(...args);}finally{zeroOneUpdateBusy--;}}
async function loadLibraryItem(...args){zeroOneUpdateBusy++;try{return await loadLibraryItemForUpdateGuard(...args);}finally{zeroOneUpdateBusy--;}}
async function deleteLibraryItem(...args){zeroOneUpdateBusy++;try{return await deleteLibraryItemForUpdateGuard(...args);}finally{zeroOneUpdateBusy--;}}
async function applySaveFolders(...args){zeroOneUpdateBusy++;try{return await applySaveFoldersForUpdateGuard(...args);}finally{zeroOneUpdateBusy--;}}
async function persistLibraryCache(...args){zeroOneUpdateBusy++;try{return await persistLibraryCacheForUpdateGuard(...args);}finally{zeroOneUpdateBusy--;}}
async function exportPlaybackVideo(...args){zeroOneUpdateBusy++;try{return await exportPlaybackVideoForUpdateGuard(...args);}finally{zeroOneUpdateBusy--;}}
window.ZeroOneUpdateGuard=()=>{let dirty=true;try{dirty=Boolean(layoutDraft)||autosaveWarningShown||localStorage.getItem(AUTOSAVE_KEY)!==JSON.stringify(createSnapshot())||playNameInput.value!==state.playName||JSON.stringify(String(playTagsInput?.value||'').split(',').map(tag=>tag.trim()).filter(Boolean))!==JSON.stringify(state.libraryMeta?.tags||[])||Boolean(playFavoriteInput?.checked)!==Boolean(state.libraryMeta?.favorite);}catch{}return {ready:true,busy:Boolean(zeroOneUpdateBusy||connectionSync.state==='busy'||folderSettingsSyncPromise||playSaveInProgress||['checking','connecting'].includes(window.OneDriveStorage?.status?.().state)||bulkTransferInProgress||dragSession||drawSession||playbackVisual||playbackTimer||playbackFrame),dirty:dirty||Boolean(document.querySelector('dialog[open] input:not([readonly]),dialog[open] textarea')),message:'編集中の内容を保存し、入力画面を閉じてから更新してください。'};};
