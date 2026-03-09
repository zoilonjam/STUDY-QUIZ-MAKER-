document.addEventListener("DOMContentLoaded", () => {

  
    let quizData = [];
    let leaderboard = [];
    let current = 0;
    let score = 0;
    let timer = 10;
    let interval;

    
    const questionInput = document.getElementById("questionInput");
    const optionsInput = document.querySelectorAll(".option");
    const correctInput = document.getElementById("correctAnswer");
    const categoryInput = document.getElementById("categoryInput");
    const explanationInput = document.getElementById("explanationInput");
    const addBtn = document.getElementById("addQuestion");
    const startBtn = document.getElementById("startQuiz");
    const questionList = document.getElementById("questionList");
    const quizArea = document.getElementById("quizArea");
    const builder = document.getElementById("builder");
    const questionEl = document.getElementById("question");
    const answersEl = document.getElementById("answers");
    const nextBtn = document.getElementById("nextBtn");
    const timerEl = document.getElementById("timer");
    const resultArea = document.getElementById("resultArea");
    const scoreText = document.getElementById("scoreText");
    const leaderboardEl = document.getElementById("leaderboard");
    const saveScoreBtn = document.getElementById("saveScore");
    const progressBar = document.getElementById("progressBar");
    const backHomeQuiz = document.getElementById("backHomeQuiz");
    const backHomeResult = document.getElementById("backHomeResult");

   
    async function initApp(){
        await loadQuizFromDB();
        await loadLeaderboardFromDB();
    }
    initApp();


    addBtn.onclick = async () => {
        let options = [];
        optionsInput.forEach(opt => options.push(opt.value));

        let quizItem = {
            question: questionInput.value.trim(),
            options: options.map(o => o.trim()),
            answer: correctInput.value.trim(),
            category: categoryInput.value.trim(),
            explanation: explanationInput.value.trim()
        };

       
        await fetch("http://localhost:4000/api/quiz", {
            method:"POST",
            headers: {"Content-Type":"application/json"},
            body: JSON.stringify(quizItem)
        });

        await loadQuizFromDB();

     
        questionInput.value = "";
        correctInput.value = "";
        categoryInput.value = "";
        explanationInput.value = "";
        optionsInput.forEach(opt => opt.value="");
    }

    
    function displayQuestions(){
        questionList.innerHTML = "";
        quizData.forEach(q => {
            let li = document.createElement("li");
            li.innerHTML = `
                ${q.question}
                <button onclick="deleteQuestion('${q._id}')">Delete</button>
            `;
            questionList.appendChild(li);
        });
    }

    // DELETE QUESTION
    window.deleteQuestion = async (id) => {
        await fetch(`http://localhost:4000/api/quiz/${id}`, { method:"DELETE" });
        await loadQuizFromDB();
    }


    startBtn.onclick = () => {
        builder.style.display="none";
        quizArea.style.display="block";
        shuffleQuestions();
        current = 0;
        score = 0;
        loadQuestion();
    }

    // SHUFFLE QUESTIONS
    function shuffleQuestions(){
        quizData.sort(() => Math.random() - 0.5);
    }

    function loadQuestion(){
        clearInterval(interval);
        answersEl.innerHTML = "";

        if(current >= quizData.length) return finishQuiz();

        let q = quizData[current];
        questionEl.textContent = q.question;

        q.options.forEach(option => {
            let btn = document.createElement("button");
            btn.textContent = option;
          btn.onclick = () => {
    let correctAnswer = q.answer.trim().toLowerCase();
    let userAnswer = option.trim().toLowerCase();

    // Disable all buttons first
    let allBtns = answersEl.querySelectorAll("button");
    allBtns.forEach(b => b.disabled = true);

    // Highlight buttons
    if(userAnswer === correctAnswer){
        score++;
        btn.style.backgroundColor = "green";
        btn.textContent += " ✔ Correct!";
    } else {
        btn.style.backgroundColor = "red";
        btn.textContent += " ✖ Wrong";

        // Highlight correct answer
        allBtns.forEach(b => {
            if(b.textContent.trim().toLowerCase() === correctAnswer){
                b.style.backgroundColor = "green";
                b.textContent += " ✔ Correct!";
            }
        });
    }

    // Show explanation if exists
    if(q.explanation){
        let expEl = document.createElement("p");
        expEl.textContent = "Explanation: " + q.explanation;
        expEl.style.marginTop = "10px";
        expEl.style.fontStyle = "italic";
        answersEl.appendChild(expEl);
    }

    // Go to next question after 2 seconds
    setTimeout(nextQuestion, 2000);
}
            answersEl.appendChild(btn);
        });

        startTimer();
        updateProgress();
    }

    // -----------------------------
    // TIMER
    // -----------------------------
    function startTimer(){
        timer = 10;
        timerEl.textContent = "Time: " + timer;
        clearInterval(interval);
        interval = setInterval(() => {
            timer--;
            timerEl.textContent = "Time: " + timer;
            if(timer <= 0) nextQuestion();
        }, 1000);
    }

    // -----------------------------
    // NEXT QUESTION
    // -----------------------------
    nextBtn.onclick = nextQuestion;
    function nextQuestion(){
        clearInterval(interval);
        current++;
        loadQuestion();
    }

    // -----------------------------
    // PROGRESS BAR
    // -----------------------------
    function updateProgress(){
        let progress = ((current)/quizData.length)*100;
        progressBar.style.width = progress + "%";
    }

    // -----------------------------
    // FINISH QUIZ
    // -----------------------------
    function finishQuiz(){
        clearInterval(interval);
        quizArea.style.display = "none";
        resultArea.style.display = "block";
        scoreText.textContent = `Score: ${score} / ${quizData.length}`;
        displayLeaderboard();
    }

    // -----------------------------
    // SAVE SCORE
    // -----------------------------
    saveScoreBtn.onclick = async () => {
        let name = document.getElementById("playerName").value.trim();
        if(!name) return alert("Enter your name");

        await fetch("http://localhost:4000/api/leaderboard", {
            method: "POST",
            headers: {"Content-Type":"application/json"},
            body: JSON.stringify({name, score})
        });

        await loadLeaderboardFromDB();
    }

    // -----------------------------
    // LOAD QUIZ & LEADERBOARD
    // -----------------------------
    async function loadQuizFromDB(){
        const res = await fetch("http://localhost:4000/api/quiz");
        const data = await res.json();
        quizData = data;
        displayQuestions();
    }

    async function loadLeaderboardFromDB(){
        const res = await fetch("http://localhost:4000/api/leaderboard");
        const data = await res.json();
        leaderboard = data;
        displayLeaderboard();
    }

    function displayLeaderboard(){
        leaderboardEl.innerHTML = "";
        leaderboard.forEach(player => {
            let li = document.createElement("li");
            li.textContent = `${player.name} - ${player.score}`;
            leaderboardEl.appendChild(li);
        });
    }

   
    function goHome(){
        builder.style.display = "block";
        quizArea.style.display = "none";
        resultArea.style.display = "none";
        clearInterval(interval);
        timerEl.textContent = "Time: 10";
        progressBar.style.width = "0%";
        current = 0;
        score = 0;
    }

    backHomeQuiz.onclick = goHome;
    backHomeResult.onclick = goHome;

});