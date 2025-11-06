// ゲーム状態
const gameState = {
    playerCount: 0,
    players: [],
    currentPlayerIndex: 0,
    currentIntroPlayerIndex: 0,
    currentTheme: '',
    introList: [],
    introThemes: [],
    quizList: [],
    currentQuizIndex: 0,
    introData: [], // プレイヤー名と自己紹介の対応
    introTimeLimit: 15 * 60,
    timer: null,
    roundsPerTheme: 1, // 1つのお題を何回回すか（デフォルトは人数分）
    currentRoundInTheme: 0, // 現在のお題内で何巡目か（1巡目=1）
    playerScores: {}, // プレイヤーごとのスコア
    typingTimerId: null // 出題文の段階表示用タイマー
};

// 画面要素
const screens = {
    setup: document.getElementById('setup-screen'),
    rules: document.getElementById('rules-screen'),
    playerInput: document.getElementById('player-input-screen'),
    intro: document.getElementById('intro-screen'),
    quizPrepare: document.getElementById('quiz-prepare-screen'),
    quiz: document.getElementById('quiz-screen'),
    answer: document.getElementById('answer-screen'),
    result: document.getElementById('result-screen')
};

// 入力要素
const playerCountSelect = document.getElementById('player-count');
const roundsPerThemeSelect = document.getElementById('rounds-per-theme');
const playerNameInput = document.getElementById('player-name-input');

// 表示要素
const currentPlayerIndicator = document.getElementById('current-player-indicator');
const themeDisplay = document.getElementById('theme-display');
const displayIntroText = document.getElementById('display-intro-text');
const introDisplay = document.getElementById('intro-display');
const quizQuestion = document.getElementById('quiz-question');
const questionLine1 = document.getElementById('question-line1');
const questionLine2 = document.getElementById('question-line2');
const countdownEl = document.getElementById('countdown');
const presenterNameSpan = document.getElementById('presenter-name');
const finalScoreSpan = document.getElementById('final-score');
const resultMessage = document.getElementById('result-message');
const introTimer = document.getElementById('intro-timer');
const feedback = document.getElementById('quiz-feedback');
const quizNumberSpan = document.getElementById('quiz-number');
const totalQuizSpan = document.getElementById('total-quiz');
const currentIntroPlayer = document.getElementById('current-intro-player');

// 回答画面用
const answerPresenterNameSpan = document.getElementById('answer-presenter-name');
const answerQuestionLine1 = document.getElementById('answer-question-line1');
const answerQuestionLine2 = document.getElementById('answer-question-line2');
const answerFeedback = document.getElementById('answer-feedback');

// ボタン
const startIntroBtn = document.getElementById('start-intro-btn');
const submitPlayerBtn = document.getElementById('submit-player-btn');
const nextIntroBtn = document.getElementById('next-intro-btn');
const drawNextCardBtn = document.getElementById('draw-next-card-btn');
const finishIntroBtn = document.getElementById('finish-intro-btn');
const startQuizBtn = document.getElementById('start-quiz-btn');
const presentQuestionBtn = document.getElementById('present-question-btn');
const toAnswerBtn = document.getElementById('to-answer-btn');
const playerAnswerButtons = document.getElementById('player-answer-buttons');
const noAnswerBtn = document.getElementById('no-answer-btn');
const nextQuizBtn = document.getElementById('next-quiz-btn');
const playerScoresDiv = document.getElementById('player-scores');
const showRulesBtn = document.getElementById('show-rules-btn');
const backToSetupBtn = document.getElementById('back-to-setup-btn');
const showResultBtn = document.getElementById('show-result-btn');
const restartBtn = document.getElementById('restart-btn');

// イベントリスナー
showRulesBtn.addEventListener('click', () => showScreen('rules'));
backToSetupBtn.addEventListener('click', () => showScreen('setup'));
showResultBtn.addEventListener('click', () => showResultScreen());
startIntroBtn.addEventListener('click', startPlayerInput);
submitPlayerBtn.addEventListener('click', submitPlayer);
nextIntroBtn.addEventListener('click', nextIntro);
drawNextCardBtn.addEventListener('click', drawNextCard);
finishIntroBtn.addEventListener('click', () => {
    console.log('finishIntroBtnがクリックされました');
    alert('クイズタイムへボタンがクリックされました');
    finishIntroTime();
});
startQuizBtn.addEventListener('click', startQuiz);
presentQuestionBtn.addEventListener('click', presentQuestion);
toAnswerBtn.addEventListener('click', goToAnswerScreen);
noAnswerBtn.addEventListener('click', handleNoAnswer);
nextQuizBtn.addEventListener('click', nextQuiz);
restartBtn.addEventListener('click', restartGame);

// お題のリスト
const themeCards = [
    '好きなおみそ汁の具',
    '何部だった？',
    '職業',
    '趣味',
    '最近あったいいこと',
    '最近買ったものでよかったもの',
    'よく見るyoutubeチャンネル',
    '気になるニュース',
    'AIを生かしたい事(仕事でも私生活でも)'
];

// プレイヤー名入力開始
function startPlayerInput() {
    if (!playerCountSelect.value) {
        alert('プレイ人数を選択してください');
        return;
    }

    gameState.playerCount = parseInt(playerCountSelect.value);
    gameState.currentPlayerIndex = 0;
    gameState.players = [];
    // 各お題は人数分ちょうど1巡のみ
    gameState.roundsPerTheme = 1;
    gameState.currentRoundInTheme = 0;

    // 最初のお題はランダム（AIお題以外から）
    const availableFirstThemes = themeCards.filter(t => t !== 'AIを生かしたい事(仕事でも私生活でも)');
    gameState.currentTheme = availableFirstThemes[Math.floor(Math.random() * availableFirstThemes.length)];
    gameState.introThemes.push(gameState.currentTheme);

    showScreen('playerInput');
    updatePlayerInputDisplay();
}

// プレイヤー名入力画面を更新
function updatePlayerInputDisplay() {
    currentPlayerIndicator.textContent = `プレイヤー ${gameState.currentPlayerIndex + 1} の名前（全${gameState.playerCount}人）`;
    playerNameInput.value = '';
    playerNameInput.focus();
}

// プレイヤーを登録
function submitPlayer() {
    const name = playerNameInput.value.trim();
    if (!name) {
        alert('名前を入力してください');
        return;
    }

    gameState.players.push(name);
    gameState.introData.push({
        player: name,
        themes: []
    });

    gameState.currentPlayerIndex++;

    if (gameState.currentPlayerIndex < gameState.playerCount) {
        updatePlayerInputDisplay();
    } else {
        // 全員登録完了
        startIntroTime();
    }
}

// 自己紹介タイム開始
function startIntroTime() {
    showScreen('intro');
    
    themeDisplay.textContent = gameState.currentTheme;
    
    gameState.currentIntroPlayerIndex = 0;
    gameState.currentRoundInTheme++;
    updateIntroDisplay();
    // 最初のプレイヤーのプロンプトを自動表示
    showPromptForCurrentPlayer();
    
    // タイマー開始
    startTimer();
    
    // ボタン状態初期化（次の人へ のみ）
    nextIntroBtn.style.display = 'inline-block';
    drawNextCardBtn.style.display = 'none';
    finishIntroBtn.style.display = 'none';
}

// タイマー開始
function startTimer() {
    gameState.timer = setInterval(() => {
        gameState.introTimeLimit--;
        const minutes = Math.floor(gameState.introTimeLimit / 60);
        const seconds = gameState.introTimeLimit % 60;
        introTimer.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
        
        if (gameState.introTimeLimit <= 60) {
            finishIntroBtn.style.display = 'inline-block';
        }
    }, 1000);
}

// 現在の自己紹介を表示
function showPromptForCurrentPlayer() {
    // 新しいお題で未設定なら1巡目開始にする
    if (gameState.currentRoundInTheme === 0) {
        gameState.currentRoundInTheme = 1;
    }
    const player = gameState.players[gameState.currentIntroPlayerIndex];
    currentIntroPlayer.textContent = `${player}さんの番`;
    displayIntroText.textContent = `${player}さん、お題「${gameState.currentTheme}」について自己紹介をお願いします！`;
    // 自己紹介履歴に（未登録なら）追加
    addIntroToHistory(player, gameState.currentTheme);
}

// 自己紹介履歴に追加
function addIntroToHistory(player, theme) {
    const intro = {
        player: player,
        theme: theme,
        text: `${player}の${theme}は...`
    };
    
    const existingIndex = gameState.introList.findIndex(
        i => i.player === player && i.theme === theme
    );
    
    if (existingIndex === -1) {
        gameState.introList.push(intro);
    }
    
    updateIntroDisplay();
}

// 自己紹介表示を更新
function updateIntroDisplay() {
    introDisplay.innerHTML = '';
    gameState.introList.slice().reverse().forEach((intro) => {
        const div = document.createElement('div');
        div.className = 'intro-item';
        div.textContent = `${intro.player}: ${intro.theme}`;
        introDisplay.appendChild(div);
    });
}

// 次の自己紹介へ
function nextIntro() {
    gameState.currentIntroPlayerIndex++;
    
    if (gameState.currentIntroPlayerIndex < gameState.playerCount) {
        // まだ同じお題で他のプレイヤーがいる → 次の人のプロンプトを自動表示
        showPromptForCurrentPlayer();
        // ボタンは「次の人へ」のみ
        nextIntroBtn.style.display = 'inline-block';
        drawNextCardBtn.style.display = 'none';
        finishIntroBtn.style.display = 'none';
    } else {
        // 現在のお題の全員終了（1巡目完了）
        gameState.currentIntroPlayerIndex = 0;
        
        // 設定した回数を回したかチェック
        if (gameState.currentRoundInTheme < gameState.roundsPerTheme) {
            // まだ同じお題をもう回す必要がある
            gameState.currentRoundInTheme++;
            // 次の巡回の最初の人を自動表示
            showPromptForCurrentPlayer();
            nextIntroBtn.style.display = 'inline-block';
            drawNextCardBtn.style.display = 'none';
            finishIntroBtn.style.display = 'none';
        } else {
            // このお題は終了。お題をリセット
            gameState.currentRoundInTheme = 0;

            // プレイするお題数の上限に達したか判定
            const themesPlayed = gameState.introThemes.length; // 既に使用したお題数
            const themesTarget = gameState.players.length;      // 目標お題数（参加人数ぶん）

            if (themesPlayed >= themesTarget) {
                // すべての自己紹介が完了 → クイズタイムへボタンを表示（自動遷移しない）
                displayIntroText.textContent = `すべての自己紹介が完了しました（${themesPlayed}/${themesTarget}お題）。「クイズタイムへ」を押してください。`;
                nextIntroBtn.style.display = 'none';
                drawNextCardBtn.style.display = 'none';
                finishIntroBtn.style.display = 'inline-block';
            } else {
                // まだ目標お題数に達していない → 次のお題へ
                displayIntroText.textContent = `お題が終了しました（${themesPlayed}/${themesTarget}お題）。「次のお題へ」を押してください。`;
                nextIntroBtn.style.display = 'none';
                drawNextCardBtn.style.display = 'inline-block';
                finishIntroBtn.style.display = 'none';
            }
        }
    }
}

// ランダムで次のカードを引く
function drawRandomNextCard() {
    const themesPlayed = gameState.introThemes.length;
    const themesTarget = gameState.players.length;

    // 最後のお題かどうかをチェック
    const isLastTheme = (themesPlayed === themesTarget - 1);

    let randomTheme;
    if (isLastTheme) {
        // 最後のお題は必ず「AIを生かしたい事(仕事でも私生活でも)」
        randomTheme = 'AIを生かしたい事(仕事でも私生活でも)';
    } else {
        // それ以外はランダム（AIお題を除く）
        const availableThemes = themeCards.filter(t =>
            !gameState.introThemes.includes(t) &&
            t !== 'AIを生かしたい事(仕事でも私生活でも)'
        );

        if (availableThemes.length === 0) {
            alert('全てのお題カードを使い切りました');
            finishIntroTime();
            return;
        }

        randomTheme = availableThemes[Math.floor(Math.random() * availableThemes.length)];
    }

    gameState.currentTheme = randomTheme;
    gameState.introThemes.push(randomTheme);
    themeDisplay.textContent = gameState.currentTheme;

    // ラウンド開始（新しいお題は1巡目から）
    gameState.currentRoundInTheme = 1;
    gameState.currentIntroPlayerIndex = 0;
    // 最初の人を自動表示し、ボタンは「次の人へ」のみ
    showPromptForCurrentPlayer();
    nextIntroBtn.style.display = 'inline-block';
    drawNextCardBtn.style.display = 'none';
    finishIntroBtn.style.display = 'none';
}

// 次のカードを引く（手動）
function drawNextCard() {
    drawRandomNextCard();
}

// 自己紹介タイム終了
function finishIntroTime() {
    console.log('クイズタイムへボタンが押されました');
    console.log('introList:', gameState.introList);
    console.log('introThemes:', gameState.introThemes);
    console.log('players:', gameState.players);

    clearInterval(gameState.timer);

    // 自己紹介が未登録でも、使用したお題とプレイヤーから最小限のリストを生成
    if (gameState.introList.length === 0) {
        console.log('introListが空なので自動生成します');
        if (gameState.introThemes.length === 0) {
            alert('自己紹介タイムでお題が使用されていません');
            return;
        }
        gameState.players.forEach(player => {
            gameState.introThemes.forEach(theme => {
                gameState.introList.push({ player, theme, text: `${player}の${theme}` });
            });
        });
    }

    // クイズリストを作成（各プレイヤー×各テーマ）
    createQuizList();

    console.log('quizPrepare画面に遷移します');
    showScreen('quizPrepare');
}

// クイズリストを作成
function createQuizList() {
    gameState.quizList = [];
    if (gameState.players.length === 0 || gameState.introThemes.length === 0) {
        totalQuizSpan.textContent = '0';
        updatePlayerScores();
        return;
    }

    // 出題数は参加人数ちょうどにする（プレイヤー順×お題は循環）
    const playerCount = gameState.players.length;
    const themes = gameState.introThemes;
    for (let i = 0; i < playerCount; i++) {
        const presenter = gameState.players[i];
        const theme = themes[i % themes.length];
        gameState.quizList.push({
            player: presenter,
            theme: theme,
            question: `私${presenter}の${theme}はなんでしょう？`,
            correctAnswer: `${presenter}さんの${theme}`,
            presenter
        });
    }

    // シャッフルはしない（順番に回す意図が見えるように）
    // 並び替えたい場合は以下を有効化
    // gameState.quizList.sort(() => Math.random() - 0.5);

    gameState.currentQuizIndex = 0;
    // プレイヤースコアを初期化
    gameState.playerScores = {};
    gameState.players.forEach(player => {
        gameState.playerScores[player] = 0;
    });
    
    totalQuizSpan.textContent = gameState.quizList.length;
    updatePlayerScores();
}

// クイズ開始
function startQuiz() {
    showScreen('quiz');
    displayNextQuiz();
}

// 次のクイズを表示
function displayNextQuiz() {
    if (gameState.currentQuizIndex >= gameState.quizList.length) {
        showResultScreen();
        return;
    }

    const quiz = gameState.quizList[gameState.currentQuizIndex];
    // 次の問題に移る前にタイプライマー停止
    if (gameState.typingTimerId) {
        clearTimeout(gameState.typingTimerId);
        gameState.typingTimerId = null;
    }
    questionLine1.textContent = '';
    questionLine2.textContent = '';
    presenterNameSpan.textContent = quiz.presenter || '-';
    
    // ボタンと表示のリセット
    document.getElementById('question-placeholder').style.display = 'block';
    document.getElementById('question-display').style.display = 'none';
    presentQuestionBtn.style.display = 'inline-block';
    if (typeof toAnswerBtn !== 'undefined' && toAnswerBtn) {
        toAnswerBtn.style.display = 'none';
    }
    feedback.classList.remove('show', 'correct', 'incorrect');
    feedback.textContent = '';
    
    quizNumberSpan.textContent = gameState.currentQuizIndex + 1;
    updatePlayerScores();
}

// 出題ボタンが押されたとき
function presentQuestion() {
    document.getElementById('question-placeholder').style.display = 'none';
    document.getElementById('question-display').style.display = 'block';
    presentQuestionBtn.style.display = 'none';

    const quiz = gameState.quizList[gameState.currentQuizIndex];

    // 出題前カウントダウン
    startCountdown(3, () => {
        const presenter = quiz.presenter;
        const prefix = `私${presenter}の`;
        const rest = quiz.question.slice(prefix.length);
        questionLine1.textContent = '';
        questionLine2.textContent = '';
        startTypewriterOn(questionLine1, prefix, 400, () => {
            startTypewriterOn(questionLine2, rest, 100, () => {
                if (typeof toAnswerBtn !== 'undefined' && toAnswerBtn) {
                    toAnswerBtn.style.display = 'inline-block';
                }
            });
        });
    });
}

// 出題文タイプライター表示（指定要素に表示）
function startTypewriterOn(targetEl, text, speedMs, onComplete) {
    // 前回のタイマーがあれば停止
    if (gameState.typingTimerId) {
        clearTimeout(gameState.typingTimerId);
        gameState.typingTimerId = null;
    }
    
    // 既存のカバーを削除
    const existingCover = targetEl.parentElement?.querySelector('.text-cover');
    if (existingCover) {
        existingCover.remove();
    }
    
    targetEl.textContent = '';
    targetEl.style.width = '';
    targetEl.style.overflow = 'visible';
    
    // 親要素のスタイルを確認
    const parent = targetEl.parentElement;
    if (parent && !parent.style.position) {
        parent.style.position = 'relative';
    }
    
    // テキスト全体を先に測定
    const tempSpan = document.createElement('span');
    tempSpan.textContent = text;
    tempSpan.style.visibility = 'hidden';
    tempSpan.style.position = 'absolute';
    tempSpan.style.fontSize = window.getComputedStyle(targetEl).fontSize;
    tempSpan.style.fontWeight = window.getComputedStyle(targetEl).fontWeight;
    document.body.appendChild(tempSpan);
    const fullTextWidth = tempSpan.offsetWidth;
    document.body.removeChild(tempSpan);
    
    // クロップ用のカバー要素を作成
    const cover = document.createElement('div');
    cover.className = 'text-cover';
    let coverWidth = fullTextWidth;
    
    if (parent) {
        parent.appendChild(cover);
    }
    
    // カバーの位置を更新する関数
    const updateCoverPosition = () => {
        if (!cover || !parent) return;
        
        // requestAnimationFrameで位置を正確に取得
        requestAnimationFrame(() => {
            const textRect = targetEl.getBoundingClientRect();
            const parentRect = parent.getBoundingClientRect();
            
            if (textRect.width > 0 && parentRect.width > 0) {
                const textLeft = textRect.left - parentRect.left;
                cover.style.cssText = `
                    position: absolute;
                    top: 0;
                    left: ${textLeft}px;
                    width: ${Math.max(0, coverWidth)}px;
                    height: 100%;
                    background: linear-gradient(135deg, #a29bfe 0%, #6c5ce7 100%);
                    pointer-events: none;
                    z-index: 1;
                    transition: none;
                `;
            }
        });
    };
    
    let i = 0;
    const typeNext = () => {
        if (i >= text.length) {
            gameState.typingTimerId = null;
            // カバーを除去
            setTimeout(() => {
                if (cover && cover.parentElement) {
                    cover.style.transition = 'width 200ms ease-out';
                    cover.style.width = '0';
                    setTimeout(() => {
                        if (cover.parentElement) {
                            cover.remove();
                        }
                    }, 200);
                }
            }, speedMs);
            if (typeof onComplete === 'function') onComplete();
            return;
        }
        targetEl.textContent += text[i];
        i++;
        
        // カバーを減らす（左から右へ現れる効果）
        if (fullTextWidth > 0) {
            const progress = i / text.length;
            coverWidth = fullTextWidth * (1 - progress);
            updateCoverPosition();
        }
        
        // 次の文字表示を予約
        if (i < text.length) {
            gameState.typingTimerId = setTimeout(typeNext, speedMs);
        } else {
            gameState.typingTimerId = null;
            if (typeof onComplete === 'function') onComplete();
        }
    };
    
    // 初期カバー位置を設定
    setTimeout(() => {
        updateCoverPosition();
    }, 0);
    
    // 最初の文字を表示
    gameState.typingTimerId = setTimeout(typeNext, speedMs);
}

// 3秒カウントダウン後に実行
function startCountdown(from, onDone) {
    countdownEl.style.display = 'block';
    let n = from;
    countdownEl.textContent = n;
    const tick = () => {
        n--;
        if (n <= 0) {
            countdownEl.style.display = 'none';
            if (typeof onDone === 'function') onDone();
            return;
        }
        countdownEl.textContent = n;
        setTimeout(tick, 1000);
    };
    setTimeout(tick, 1000);
}

// 正解者を記録
function markPlayerCorrect(player) {
    gameState.playerScores[player] = (gameState.playerScores[player] || 0) + 1;
    if (answerFeedback) {
        answerFeedback.textContent = `${player}さん、正解！+1ポイント`;
        answerFeedback.classList.add('show', 'correct');
    }
    document.querySelectorAll('.player-answer-btn').forEach(btn => {
        btn.disabled = true;
        (btn).style.opacity = '0.5';
    });
    noAnswerBtn.disabled = true;
    noAnswerBtn.style.opacity = '0.5';
    
    // 最後のクイズかチェック
    if (gameState.currentQuizIndex >= gameState.quizList.length - 1) {
        // 最後のクイズだった → 結果発表ボタンを表示
        showResultBtn.style.display = 'inline-block';
        nextQuizBtn.style.display = 'none';
    } else {
        nextQuizBtn.style.display = 'inline-block';
        showResultBtn.style.display = 'none';
    }
    updatePlayerScores();
}

// 誰も正解しなかった場合
function handleNoAnswer() {
    if (answerFeedback) {
        answerFeedback.textContent = '誰も正解しませんでした';
        answerFeedback.classList.add('show', 'incorrect');
    }
    document.querySelectorAll('.player-answer-btn').forEach(btn => {
        btn.disabled = true;
        (btn).style.opacity = '0.5';
    });
    noAnswerBtn.disabled = true;
    noAnswerBtn.style.opacity = '0.5';
    
    // 最後のクイズかチェック
    if (gameState.currentQuizIndex >= gameState.quizList.length - 1) {
        // 最後のクイズだった → 結果発表ボタンを表示
        showResultBtn.style.display = 'inline-block';
        nextQuizBtn.style.display = 'none';
    } else {
        nextQuizBtn.style.display = 'inline-block';
        showResultBtn.style.display = 'none';
    }
}

// 次のクイズへ
function nextQuiz() {
    gameState.currentQuizIndex++;
    if (answerFeedback) answerFeedback.classList.remove('show', 'correct', 'incorrect');
    
    // 最後のクイズかチェック
    if (gameState.currentQuizIndex >= gameState.quizList.length) {
        // 最後のクイズだった → 結果発表ボタンを表示
        showResultBtn.style.display = 'inline-block';
        nextQuizBtn.style.display = 'none';
    } else {
        showScreen('quiz');
        displayNextQuiz();
    }
}

// プレイヤースコアを更新
function updatePlayerScores() {
    playerScoresDiv.innerHTML = '';
    const sortedPlayers = Object.entries(gameState.playerScores)
        .sort((a, b) => b[1] - a[1]); // スコア順にソート
    
    sortedPlayers.forEach(([player, score]) => {
        const div = document.createElement('div');
        div.className = 'player-score-item';
        div.textContent = `${player}: ${score}点`;
        if (score > 0) {
            div.style.fontWeight = 'bold';
        }
        playerScoresDiv.appendChild(div);
    });
}

// 結果画面を表示
function showResultScreen() {
    const sortedPlayers = Object.entries(gameState.playerScores)
        .sort((a, b) => b[1] - a[1]);
    
    if (sortedPlayers.length > 0) {
        const maxScore = sortedPlayers[0][1];
        const winners = sortedPlayers.filter(([_, score]) => score === maxScore);
        
        if (winners.length === 1) {
            finalScoreSpan.textContent = `${winners[0][0]}さんが優勝！`;
            resultMessage.textContent = `最終スコア: ${winners[0][1]}点`;
        } else {
            finalScoreSpan.textContent = '引き分け！';
            resultMessage.textContent = `優勝者: ${winners.map(w => w[0]).join('さん、')}さん（${maxScore}点）`;
        }
        
        // 全員のスコアを表示
        const scoresList = sortedPlayers.map(([player, score]) => `${player}: ${score}点`).join('<br>');
        resultMessage.innerHTML += '<br><br><strong>全員のスコア:</strong><br>' + scoresList;
    } else {
        finalScoreSpan.textContent = 'ゲーム終了';
        resultMessage.textContent = 'スコアが記録されませんでした';
    }
    
    showScreen('result');
}

// 画面表示
function showScreen(screenName) {
    console.log('showScreen呼び出し:', screenName);
    console.log('screens[screenName]:', screens[screenName]);

    if (!screens[screenName]) {
        console.error('画面が見つかりません:', screenName);
        alert('エラー: 画面が見つかりません - ' + screenName);
        return;
    }

    Object.values(screens).forEach(screen => {
        if (screen) screen.classList.remove('active');
    });
    screens[screenName].classList.add('active');
    console.log('画面遷移完了:', screenName);
}

// リスタート
function restartGame() {
    gameState.playerCount = 0;
    gameState.players = [];
    gameState.currentPlayerIndex = 0;
    gameState.currentIntroPlayerIndex = 0;
    gameState.currentTheme = '';
    gameState.introList = [];
    gameState.introThemes = [];
    gameState.quizList = [];
    gameState.currentQuizIndex = 0;
    gameState.introData = [];
    gameState.introTimeLimit = 15 * 60;
    gameState.roundsPerTheme = 1;
    gameState.currentRoundInTheme = 0;
    gameState.playerScores = {};
    
    if (gameState.timer) {
        clearInterval(gameState.timer);
    }
    
    playerCountSelect.value = '';
    roundsPerThemeSelect.value = '1';
    playerNameInput.value = '';
    introDisplay.innerHTML = '';
    
    showScreen('setup');
}

function goToAnswerScreen() {
    const quiz = gameState.quizList[gameState.currentQuizIndex];
    answerPresenterNameSpan.textContent = quiz.presenter || '-';
    const presenter = quiz.presenter;
    const prefix = `私${presenter}の`;
    const rest = quiz.question.slice(prefix.length);
    answerQuestionLine1.textContent = prefix;
    answerQuestionLine2.textContent = rest;

    // 準備
    answerFeedback.classList.remove('show', 'correct', 'incorrect');
    answerFeedback.textContent = '';
    playerAnswerButtons.innerHTML = '';
    gameState.players.forEach(player => {
        if (player !== quiz.presenter) {
            const btn = document.createElement('button');
            btn.className = 'btn btn-success player-answer-btn';
            btn.textContent = player;
            btn.addEventListener('click', () => markPlayerCorrect(player));
            playerAnswerButtons.appendChild(btn);
        }
    });
    noAnswerBtn.disabled = false;
    noAnswerBtn.style.opacity = '1';
    nextQuizBtn.style.display = 'none';
    showResultBtn.style.display = 'none';
    showScreen('answer');
}
