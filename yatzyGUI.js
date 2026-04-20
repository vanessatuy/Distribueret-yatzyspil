import { getThrowCount, getDicesHeld, resetDicesHeld, throwDices, holdDice, showResults, saveFieldtoPointFields, getSum, getBonus, getTotal, resetThrowCount, updatePlayerStatus, getPlayer, getPlayers, updatePlayerLocked } from './yatzyfacade.js';

let firstThrow = false; // til at enable felter og eventhandlers, når man har kastet første gang
let handlers = {}; // gemmer eventhandlers ref for at kunne fjerne dem
let selected = false; // holder styr på om kun et inputfelt er valgt i hver runde 
let countLockedFields = 0;  // når alle felter er valgt afsluttes spillet
let players = await getPlayers();

document.querySelector("#bottom").innerHTML = generateTable();
document.querySelector("#konkurrent").innerHTML = await konkurrent();
document.getElementById("navn").textContent = "Spillernavn: " + sessionStorage.getItem("name");

async function konkurrent() {
    let players = await getPlayers();
    let egenPlayer = await getPlayer();
    let antalSpillere = Object.keys(players).length;

    if (antalSpillere > 1) {
        document.getElementById("konkurrent1").textContent = "";

        let tabel = '<table>';
        let overskrifter = ['Navn', 'Aktuel score', 'Gennemførelse'];

        tabel += '<tr>';
        for (let i = 0; i < overskrifter.length; i++) {
            tabel += '<th>' + overskrifter[i] + '</th>';
        }
        tabel += '</tr>';

        for (let key in players) {
            console.log("Players fra getPlayers2:", players);

            let p = players[key];
            if (p.name !== egenPlayer.name) {
                if (p.isActive === true || p.isActive === "true") {
                    let locked = parseFloat((p.locked / 15) * 100).toFixed(1); // toFixed(1) = kun en decimal
                
                    tabel += '<tr>'; 
                    tabel += '<td>' + p.name + '</td>';
                    tabel += '<td>' + p.pointFields["total"] + '</td>';
                    tabel += '<td><div style="background:#ddd; width:100px; height:20px;">' +
                        '<div style="background:green; width:' + locked + '%; height:100%;">' + locked + "%" + '</div>' +
                        '</div></td>';
                    tabel += '</tr>';
                }
            }
        }
        tabel += '</table>';
        return tabel;
    } else {
        document.getElementById("konkurrent1").textContent = "Du er den eneste aktive spiller på denne server";
        return "";
    }
}

// tabel til #bottom
function generateTable() {
    const topLabels = ["1-s", "2-s", "3-s", "4-s", "5-s"];
    const buttomLabels = ["One pair", "Two pairs", "Three same", "Four same", "Full house", "Small straight", "Large straight", "Chance"];

    let result = '<table class = "pointTavle">';

    // række: 1-s til 5-s
    for (let i = 0; i < topLabels.length; i++) {
        result += `<tr><td>${topLabels[i]}</td><td><input type = "text" id = "input${i + 1}" readonly/></td></tr>`
    }

    // række: 6-2, sum bonus
    const sixthRowLabels = ["6-s", "Sum", "Bonus"];
    result += '<tr>';
    for (let i = 0; i < sixthRowLabels.length; i++) {
        result += `<td>${sixthRowLabels[i]}</td><td><input type = "text" id = "input${i + 6}" readonly/></td>`
    }
    result += '</tr>'

    // række: resten eksk. yatzy og total
    for (let i = 0; i < buttomLabels.length; i++) {
        result += `<tr><td>${buttomLabels[i]}</td><td><input type = "text" id = "input${i + 9}" readonly/></td></tr>`
    }

    // række: yatzy og total
    const yatzyTotalLabel = ["Yatzy", "Total"];
    result += '<tr>';
    for (let i = 0; i < yatzyTotalLabel.length; i++) {
        result += `<td>${yatzyTotalLabel[i]}</td><td><input type = "text" id = "input${i + 17}" readonly/></td>`
    }
    result += '</tr>'

    result += '</table>'
    return result;
}

// tjekker om der er markeret inputfelter, hvis ja resettes dices held
async function removeHeldDicesIfNewTurn() {
    let foundLockedPointField = false;

    for (let i = 1; i < 18; i++) {
        let field = document.querySelector(`#input${i}`);
        if (field.classList.contains("lockedPointField")) {
            foundLockedPointField = true;
            break;
        }
    }

    let throwCount = await getThrowCount();
    if (foundLockedPointField || throwCount == 3) {
        await resetDicesHeld();
        updateDiceBorder();
    }
}

// roll knap
let rollKnap = document.querySelector('#rollButton');

rollKnap.onclick = () => roll();

async function roll() {
    if (!firstThrow) {
        disableFalse();
        labelAndFieldEventHandler();
        holdDicesEventHandler();
        firstThrow = true;
    }

    removeHeldDicesIfNewTurn();
    updateDiceBorder();
    let dicesHeld = await getDicesHeld();
    let dicevalues = await throwDices(dicesHeld);

    let images = document.querySelectorAll(".dice");
    for (let i = 0; i < images.length; i++) {
        images[i].src = `dicesimages/d${dicevalues[i]}.png`;
    }

    // opdater turn:
    let turn = await getThrowCount();
    document.querySelector("#turnLabel").innerHTML = `Turn: ${turn}`;

    /// efter 3 kast disables roll
    if (turn == 3) {
        document.querySelector("#rollButton").disabled = true;
    }

    await lockFields();
    document.querySelector("#konkurrent").innerHTML = await konkurrent();
    showResultsGUI();
}

// fasthold/frigiv billeder af terninger
function holdDicesEventHandler() {
    let images = document.querySelectorAll(".dice");
    for (let i = 0; i < images.length; i++) {
        images[i].addEventListener("click", async () => {
            await holdDice(i)
            updateDiceBorder();
        })
    }
}

// markerer de fastholdte terning
async function updateDiceBorder() {
    let images = document.querySelectorAll(".dice");
    let dicesHeld = await getDicesHeld();
    for (let i = 0; i < images.length; i++) {
        if (dicesHeld[i]) {
            images[i].classList.add("heldDice");
        } else {
            images[i].classList.remove("heldDice");
        }
    }
}

async function showResultsGUI() {
    let resultsFromLogic = await showResults();

    //resultater for 1-s til 5-s 
    for (let i = 1; i <= 5; i++) {
        let inputFelt = document.querySelector(`#input${i}`);
        if (!inputFelt.classList.contains("permLockedPointField")) {
            inputFelt.value = resultsFromLogic[i - 1];
        }
    }

    // resultat for 6-s
    let inputFelt6 = document.querySelector("#input6");
    if (!inputFelt6.classList.contains("permLockedPointField")) {
        inputFelt6.value = resultsFromLogic[5];
    }
    // resultat for resten eksl. yatzy
    for (let i = 9; i <= 16; i++) {
        let inputFelt = document.querySelector(`#input${i}`);
        if (!inputFelt.classList.contains("permLockedPointField")) {
            inputFelt.value = resultsFromLogic[i - 3];
        }
    }

    // resultat for yatzy
    let inputFeltyatzy = document.querySelector("#input17");
    if (!inputFeltyatzy.classList.contains("permLockedPointField")) {
        inputFeltyatzy.value = resultsFromLogic[14];
    }

    showSumBonusTotal();
}

// setter inputfelters disable = false (bruges til spillets start)
function disableFalse() {
    for (let i = 1; i < 18; i++) {
        document.querySelector(`#input${i}`).disabled = false;
    }
}

// eventhandlers på label og tilhørende inputfelt 
function labelAndFieldEventHandler() {
    let tableRows = document.querySelectorAll(".pointTavle tr")

    // 1-s til 6-s
    for (let i = 1; i <= 6; i++) {
        let label = tableRows[i - 1].children[0];
        let inputId = document.getElementById(`input${i}`);

        handlers[`input${i}`] = async function eventHandler() { // handler id svarer til felternes inputid
            // fortryder valg 
            if (inputId.classList.contains("lockedPointField")) {
                inputId.classList.remove("lockedPointField");
                selected = false;
                let throwCount = await getThrowCount();
                if (throwCount == 3) {
                    document.querySelector("#rollButton").disabled = true;
                }
            } else if (!selected) {
                inputId.classList.add("lockedPointField"); // farvemarkering
                selected = true;
                let throwCount = await getThrowCount();
                if (throwCount == 3) {
                    document.querySelector("#rollButton").disabled = false;
                }

            }
        }
        label.addEventListener("click", handlers[`input${i}`]);
        inputId.addEventListener("click", handlers[`input${i}`]);
    }

    // resten
    for (let i = 9; i <= 17; i++) {
        let label = tableRows[i - 3].children[0];
        let inputId = document.getElementById(`input${i}`);

        handlers[`input${i}`] = async function eventHandler() {
            // fortryder valg 
            if (inputId.classList.contains("lockedPointField")) {
                inputId.classList.remove("lockedPointField");
                selected = false;
                let throwCount = await getThrowCount();
                if (throwCount == 3) {
                    document.querySelector("#rollButton").disabled = true;
                }
            } else if (!selected) {
                inputId.classList.add("lockedPointField");
                selected = true;
                let throwCount = await getThrowCount();
                if (throwCount == 3) {
                    document.querySelector("#rollButton").disabled = false;
                }
            }
        }
        label.addEventListener("click", handlers[`input${i}`]);
        inputId.addEventListener("click", handlers[`input${i}`]);
    }
}

async function showSumBonusTotal() {
    document.querySelector("#input7").value = await getSum();
    document.querySelector("#input8").value = await getBonus();
    document.querySelector("#input18").value = await getTotal();
}


// låser inputfelt der er valgt med .lockedPointField
async function lockFields() {
    let egenPlayer = await getPlayer();
    console.log(egenPlayer);
    for (let i = 1; i < 18; i++) {
        let field = document.querySelector(`#input${i}`);

        if (field.classList.contains("lockedPointField")) {
            field.classList.remove("lockedPointField");
            field.classList.add("permLockedPointField");

            countLockedFields++;
            //console.log("GUIs field.id ", field.id);
            await saveFieldtoPointFields(field.id, field.value);

            field.disabled = true;

            selectedAndNewTurn();

            field.removeEventListener("click", handlers[`input${i}`]);
        }
    }
    await updatePlayerLocked(egenPlayer.name, countLockedFields);
    document.querySelector("#konkurrent").innerHTML = await konkurrent();
    await showSumBonusTotal();
    await gameOverGUI();
}

async function selectedAndNewTurn() {
    if (selected) {
        selected = false;
        document.querySelector("#rollButton").disabled = false;
        await resetThrowCount();
        updateDiceBorder();
        let turn = await getThrowCount();
        document.querySelector("#turnLabel").innerHTML = `Turn: ${turn}`;
    }
}

async function gameOverGUI() {
    if (countLockedFields == 15) {
        if (confirm("Tak for at spille! 'OK' for at se scoreboard")) {
            await updatePlayerStatus(getPlayer());
            window.location.href = "yatzystart.html"; // opdatere siden
        }
    }
}








