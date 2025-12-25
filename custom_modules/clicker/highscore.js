function czascv(ms, seconds = false) {
    total_seconds = (ms / 1000);

    if (seconds) {
        return total_seconds;
    } else {
        time = '';

        value = {
            "hours": 0,
            "minutes": 0,
            "seconds": 0
        }

        if (total_seconds >= 3600) {
            value['hours'] = Math.floor(total_seconds / 3600);
            total_seconds = total_seconds % 3600;

            time = time + value['hours'] + ':';
        }

        if (total_seconds >= 60) {
            value['minutes'] = Math.floor(total_seconds / 60);
            total_seconds = total_seconds % 60;

            time = time + value['minutes'] + ':';
        } else {
            time = time + '0:';
        }

        value['seconds'] = Math.floor(total_seconds);

        if (value['seconds'] < 10) {
            value['seconds'] = '0' + value['seconds'];
        }

        time = time + value['seconds'];

        return time;
    }
};

function scores(tab) {
    msg = tab;
    temat = msg.pop();
    wiad = "Zrobione sprawozdania: " + String(msg.shift()) + "\n";
    wiad = wiad + "Sprawozdania na sekunde: " + String(msg.shift()) + "\n";
    msg = Object.values(msg);
    for (i = 1; i <= 13; i++) {
        wiad = wiad + "Nauczyciel" + String(i) + ": " + String(msg.shift()) + "\n";
        msg = Object.values(msg);
    };
    for (i = 1; i <= 7; i++) {
        wiad = wiad + "Dodatek" + String(i) + ": " + String(msg.shift()) + "\n";
        msg = Object.values(msg);
    };
    for (i = 1; i <= 10; i++) {
        wiad = wiad + "Zdolnosc" + String(i) + ": " + String(msg.shift()) + "\n";
        msg = Object.values(msg);
    };
    for (i = 1; i <= 10; i++) {
        wiad = wiad + "Czasz zdolnosci" + String(i) + ": " + String(msg.shift()) + "\n";
        msg = Object.values(msg);
    };
    wiad = wiad + "Klikniecia: " + String(msg.shift()) + "\n";
    wiad = wiad + "Czas gry: " + czascv(String(msg.shift())) + "\n";
    wiad = wiad + "Zloci nauczyciele: " + String(msg.shift()) + "\n";
    wiad = wiad + "Kolokwia: " + String(msg.shift()) + "\n";
    wiad = wiad + "Klasa: " + String(msg.pop()) + "\n";
    wiad = wiad + "Co ile zapis: " + String(msg.pop()) + "\n";

    return "[ "+temat+" ]\n\n"+wiad;
}

// module.exports = {
//     clicker_highscore: scores
// };
export {scores as clicker_highscore}