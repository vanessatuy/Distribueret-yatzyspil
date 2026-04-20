let players = {};

function getPlayersSorted() {
    let result = [];

    for (let key in players) {
        let p = players[key];
        if (p.isActive == false) {
            result.push(p);
        }
    }

    bubbleSort(result);
    return result;
}

function bubbleSort(list) {
    for (let i = list.length - 1; i >= 0; i--) {
        for (let j = 0; j <= i - 1; j++) {
            if (list[j].pointFields["total"] < list[j + 1].pointFields["total"]) {
                console.log(list[j].pointFields["total"]);
                let temp = list[j];
                list[j] = list[j + 1];
                list[j + 1] = temp;
            }
        }
    }
    return list;
}

function updatePlayerStatus(player) {
    players[player].isActive = false;
}

function getPlayer(playerName) {
    return players[playerName];
}

function updatePlayerLocked(playerName, locked) {
    if (players[playerName]) {
        players[playerName].locked = locked;
    }
}

function getPlayers() {
    let allPlayers = {};
    for (let key in players) {
        allPlayers[key] = { ...players[key] }; // kopier hele objektet inkl. locked
    }
    return allPlayers;
}


function getThrowCount(player) {
    return players[player].throwCount;
}
function resetThrowCount(player) {
    players[player].throwCount = 1;
}

function getDicesHeld(player) {
    return players[player].dicesHeld;
}

function resetDicesHeld(player) {
    players[player].dicesHeld = [false, false, false, false, false];
}


function throwDices(dicesHeld, player) {
    for (let i = 0; i < dicesHeld.length; i++) {
        if (!dicesHeld[i]) {
            let random = Math.floor(Math.random() * 6) + 1;
            players[player].values[i] = random;
        }
    }
    players[player].throwCount++;
    return players[player].values;
}

// viser værdiernes antal forekomster
function frequency(player) {
    let freq = [0, 0, 0, 0, 0, 0, 0];
    for (let value of players[player].values) {
        freq[value]++;
    }
    return freq;
}


// beregner point for '1-s' osv.
function sameValuePoints(value, player) {
    let freq = frequency(player);
    return freq[value] * value; // antal gange en bestemt værdi forekommer * værdi
}


// point for et par med den højeste værdi
function onePairPoints(player) {
    let freq = frequency(player);
    for (let i = freq.length - 1; i >= 1; i--) {  // går baglæns for at finde den højeste værdi
        if (freq[i] >= 2) {
            return i * 2;
        }
    }
    return 0;
}


function twoPairPoints(player) {
    let freq = frequency(player);
    let result = 0;
    let countPair = 0;

    for (let i = freq.length - 1; i >= 1; i--) {
        if (freq[i] >= 2) {
            result += i * 2;
            countPair++;
            if (countPair == 2) {
                return result;
            }
        }
    }
    return 0;
}

// 3 ens værdier 
function threeSamePoints(player) {
    let freq = frequency(player);
    for (let i = freq.length - 1; i >= 1; i--) {
        if (freq[i] >= 3) {
            return i * 3;
        }
    }
    return 0;
}

// 4 ens værdier
function fourSamePoints(player) {
    let freq = frequency(player);
    for (let i = freq.length - 1; i >= 1; i--) {
        if (freq[i] >= 4) {
            return i * 4;
        }
    }
    return 0;
}

// full house: 3 ens og 2 ens
function fullHousePoints(player) {
    let freq = frequency(player);
    let threes = 0;
    let pair = 0;
    let result = 0;

    for (let i = 1; i < freq.length; i++) {
        if (freq[i] == 3) {
            threes = i * 3;
        }
        if (freq[i] == 2) {
            pair = i * 2;
        }
    }

    if (threes != 0 && pair != 0) {
        result = threes + pair;
    }
    return result;
}

// small straight er en af hver værdi fra 1-5
function smallStraightPoints(player) {
    let freq = frequency(player);
    let countValue = 0;

    for (let i = 1; i < freq.length - 1; i++) {
        if (freq[i] == 1) {
            countValue++;
        }
        if (countValue == 5) {
            return 15;
        }
    }
    return 0;
}

// large straight er en af hver værdi fra 2-6
function largeStraightPoints(player) {
    let freq = frequency(player);
    let countValue = 0;

    for (let i = 2; i < freq.length; i++) {
        if (freq[i] == 1) {
            countValue++;
        }
        if (countValue == 5) {
            return 20;
        }
    }
    return 0;
}

// sum af alle værdier 
function chancePoints(player) {
    let result = 0;
    for (let i = 0; i < players[player].values.length; i++) {
        result += players[player].values[i];
    }
    return result;
}

// yatzy er fem ens
function yatzyPoints(player) {
    let freq = frequency(player);
    for (let i = 0; i < freq.length; i++) {
        if (freq[i] == 5) {
            return 50;
        }
    }
    return 0;
}

// fastholder/frigiver terning
function holdDice(index, player) {
    if (index >= 0 && index < 5) {
        players[player].dicesHeld[index] = !players[player].dicesHeld[index]
    }
}

// til at vise resultater (i pointfelter i GUI) 
function showResults(player) {
    let result = []

    // 1-s til 6-s udfyldes i results' index 0-5
    for (let i = 0; i <= 5; i++) {
        result.push(sameValuePoints((i + 1), player));
    }

    // index 6-14
    result.push(onePairPoints(player));
    result.push(twoPairPoints(player));
    result.push(threeSamePoints(player));
    result.push(fourSamePoints(player));
    result.push(fullHousePoints(player));
    result.push(smallStraightPoints(player));
    result.push(largeStraightPoints(player));
    result.push(chancePoints(player));
    result.push(yatzyPoints(player));
    return result;
}

// returnerer true, hvis spillernavnet ikke er optaget
function addPlayer(name) {
    if (!players[name]) {
        players[name] = {
            name: name,
            isActive: true,
            throwCount: 0,
            dicesHeld: [false, false, false, false, false],
            values: [0, 0, 0, 0, 0],
            locked: 0,
            pointFields: {
                "1s": 0, "2s": 0, "3s": 0, "4s": 0, "5s": 0, "6s": 0,
                "onePair": 0, "twoPair": 0, "threeSame": 0, "fourSame": 0,
                "fullHouse": 0, "smallStraight": 0, "largeStraight": 0, "chance": 0, "yatzy": 0,
                "sum": 0, "bonus": 0, "total": 0
            }
        };
        return true;
    } else {
        return false;
    }
}

function saveFieldtoPointFields(inputId, valueBeforePars, player) { 
    let value = parseInt(valueBeforePars);

    if (inputId == "input1") {
        players[player].pointFields["1s"] = value;
    } else if (inputId == "input2") {
        players[player].pointFields["2s"] = value;
    } else if (inputId == "input3") {
        players[player].pointFields["3s"] = value;
    } else if (inputId == "input4") {
        players[player].pointFields["4s"] = value;
    } else if (inputId == "input5") {
        players[player].pointFields["5s"] = value;
    } else if (inputId == "input6") {
        players[player].pointFields["6s"] = value;
    } else if (inputId == "input9") {
        players[player].pointFields["onePair"] = value;
    } else if (inputId == "input10") {
        players[player].pointFields["twoPair"] = value;
    } else if (inputId == "input11") {
        players[player].pointFields["threeSame"] = value;
    } else if (inputId == "input12") {
        players[player].pointFields["fourSame"] = value;
    } else if (inputId == "input13") {
        players[player].pointFields["fullHouse"] = value;
    } else if (inputId == "input14") {
        players[player].pointFields["smallStraight"] = value;
    } else if (inputId == "input15") {
        players[player].pointFields["largeStraight"] = value;
    } else if (inputId == "input16") {
        players[player].pointFields["chance"] = value;
    } else if (inputId == "input17") {
        players[player].pointFields["yatzy"] = value;
    }
    sumAndBonus(player);
    total(player);
}

function sumAndBonus(player) {
    players[player].pointFields["sum"] = getSum(player);
    players[player].pointFields["bonus"] = getBonus(player);
}


function getSum(player) {
    let sum = 0;
    let sumOf1sTo6s = ["1s", "2s", "3s", "4s", "5s", "6s"];
    for (let i = 0; i < sumOf1sTo6s.length; i++) {
        sum += players[player].pointFields[sumOf1sTo6s[i]];
    }
    return sum;
}

function getBonus(player) {
    if (getSum(player) >= 63) {
        return 50;
    } else {
        return 0;
    }
}

function total(player) {
    players[player].pointFields["total"] = 0;
    let eachField = ["sum", "onePair", "twoPair", "threeSame", "fourSame", "fullHouse", "smallStraight", "largeStraight", "chance", "yatzy", "bonus"];
    for (let i = 0; i < eachField.length; i++) {
        players[player].pointFields["total"] += players[player].pointFields[eachField[i]];
    }
}

function getTotal(player) {
    return players[player].pointFields["total"];
}

export { resetDicesHeld, resetThrowCount, getTotal, getBonus, getSum, saveFieldtoPointFields, getDicesHeld, throwDices, holdDice, showResults, getThrowCount, addPlayer, getPlayers, getPlayersSorted, updatePlayerStatus, getPlayer, updatePlayerLocked };
