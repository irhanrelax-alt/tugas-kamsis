var readline = require('readline');
var fs = require('fs');
var rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});
var BLOCK_SIZE = 4;
var IV_DEFAULT = 7; 

function substitute(data, key, extra, isEncrypt) {
    var keyBesar = key.toUpperCase().replace(/[^A-Z]/g, '');
    var hasil = "";
    for (var i = 0; i < data.length; i++) {
        var char = data[i];
        if (char == ' ') {
            hasil += ' ';
        } else {
            var isUpper = (char == char.toUpperCase());
            var base = isUpper ? 65 : 97;
            var code = char.charCodeAt(0) - base;
            var kChar = keyBesar.charCodeAt(i % keyBesar.length) - 65;
            var geser = kChar + extra;
            var newCode;
            if (isEncrypt) {
                newCode = (code + geser) % 26;
            } else {
                newCode = (code - (geser % 26) + 26) % 26;
            }
            hasil += String.fromCharCode(newCode + base);
        }
    }
    return hasil;
}

function permute(data) {
    var arr = data.split('');
    for (var i = 0; i < arr.length - 1; i += 2) {
        var temp = arr[i];
        arr[i] = arr[i+1];
        arr[i+1] = temp;
    }
    return arr.join('');
}

function mirror(data) {
    var hasil = "";
    for (var i = data.length - 1; i >= 0; i--) {
        hasil += data[i];
    }
    return hasil;
}

function textToBinary(text) {
    var hasil = "";
    for (var i = 0; i < text.length; i++) {
        var bin = text.charCodeAt(i).toString(2);
        while (bin.length < 8) {
            bin = "0" + bin;
        }
        hasil += bin + " ";
    }
    return hasil.trim();
}

function showMenu() {
    console.log("\n==========================================");
    console.log("   Symmetric Cipher - CBC Mode Protocol   ");
    console.log("==========================================");
    console.log("\n[ MENU UTAMA ]");
    console.log("1. Enkripsi (Plaintext --> Ciphertext)");
    console.log("2. Dekripsi (Ciphertext --> Plaintext)");
    console.log("3. Enkripsi (Dari File input.txt)");
    console.log("4. Selesai");
    rl.question("\nPilihan: ", function(pilih) {
        if (pilih == "1") {
            handleEncrypt(false);
        } else if (pilih == "2") {
            handleDecrypt();
        } else if (pilih == "3") {
            handleEncrypt(true);
        } else if (pilih == "4") {
            console.log("\nSelesai...");
            rl.close();
        } else {
            console.log("\nPilihan tidak valid!");
            showMenu();
        }
    });
}

function handleEncrypt(pilihFile) {
    if (pilihFile) {
        if (!fs.existsSync('input.txt')) {
            console.log("\n[!] Error: File 'input.txt' tidak ditemukan!");
            return showMenu();
        }
        var dataFile = fs.readFileSync('input.txt', 'utf8');
        startProcess(dataFile, true);
    } else {
        console.log("\n[ ENKRIPSI: Plaintext --> Ciphertext ]");
        rl.question("Input Plaintext : ", function(input) {
            startProcess(input, false);
        });
    }

    function startProcess(teks, isFile) {
        rl.question("Input Kunci     : ", function(kunci) {
            var out = "";
            var prev = IV_DEFAULT; 
            for (var i = 0; i < teks.length; i += BLOCK_SIZE) {
                var blok = teks.substring(i, i + BLOCK_SIZE);
                var s = substitute(blok, kunci, prev, true);
                var p = permute(s);
                var m = mirror(p);
                out += m;
                prev = m.charCodeAt(m.length - 1) % 26;
            }
            if (isFile) {
                fs.writeFileSync('output_cipher.txt', out);
                console.log("\n--- HASIL (DARI FILE) ---");
                console.log("Isi input.txt     : " + teks);
                console.log("Ciphertext (Teks) : " + out);
                console.log("Ciphertext (Biner): " + textToBinary(out));
                console.log("Hasil disimpan di : output_cipher.txt");
            } else {
                console.log("\n--- HASIL PROSES ---");
                console.log("Plaintext (Teks)  : " + teks);
                console.log("Plaintext (Biner) : " + textToBinary(teks));
                console.log("------------------------------------------");
                console.log("Ciphertext (Biner): " + textToBinary(out));
                console.log("Ciphertext (Teks) : " + out);
            }
            console.log("------------------------------------------\n");
            showMenu();
        });
    }
}

function handleDecrypt() {
    console.log("\n[ DEKRIPSI: Ciphertext --> Plaintext ]");
    rl.question("Input Ciphertext : ", function(inCiph) {
        rl.question("Input Kunci      : ", function(k) {
            var outP = "";
            var prev = IV_DEFAULT; 
            for (var i = 0; i < inCiph.length; i += BLOCK_SIZE) {
                var blok = inCiph.substring(i, i + BLOCK_SIZE);
                var m = mirror(blok);
                var p = permute(m);
                var s = substitute(p, k, prev, false);
                outP += s;
                prev = blok.charCodeAt(blok.length - 1) % 26;
            }
            console.log("\n--- HASIL PEMULIHAN ---");
            console.log("Ciphertext (Teks) : " + inCiph);
            console.log("Ciphertext (Biner): " + textToBinary(inCiph));
            console.log("------------------------------------------");
            console.log("Plaintext (Teks)  : " + outP);
            console.log("Plaintext (Biner) : " + textToBinary(outP));
            console.log("------------------------------------------\n");
            showMenu();
        });
    });
}

showMenu();
