const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));
const cheerio = require('cheerio');
const chalk = require('chalk');
const readlineSync = require('readline-sync');

const getJudul = async (judul) => {
    try {
        const response = await fetch(`https://tv6.lk21official.cc/?s=${encodeURIComponent(judul)}`, {
            method: 'GET',
            headers: {
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",
            },
        });
        const result = await response.text();
        const $ = cheerio.load(result);

        const films = [];
        // Selector yang lebih spesifik: hanya ambil tautan yang mengarah ke halaman film
        $('div.movie-box a[href*="tv6.lk21official.cc"]').each((i, el) => {
            const link = $(el).attr('href');
            const title = $(el).text().trim();
            if (link && title && !link.includes('page') && !link.includes('trailer') && !link.includes('TRAILER')) {
                films.push({ link, title });
            }
        });

        return films.length > 0 ? { films } : null;
    } catch (err) {
        console.error("Error di getJudul:", err.message);
        return null;
    }
};

const getDownloadSource = async (link) => {
    try {
        const response = await fetch(link, {
            method: 'GET',
            headers: {
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",
            },
        });
        const result = await response.text();
        const $ = cheerio.load(result);

        const downloadLinks = [];
        // Selector yang lebih spesifik: hanya ambil tombol unduhan yang relevan
        $('a.btn-download, a[href*="download"], a[href*="nonton"], a[href*="layarkaca21"], a[href*="dunia21"]').each((i, el) => {
            const dlLink = $(el).attr('href');
            if (dlLink && !dlLink.includes('trailer') && !dlLink.includes('TRAILER') && !dlLink.includes('facebook') && !dlLink.includes('twitter') && !dlLink.includes('whatsapp') && !dlLink.includes('telegram')) {
                downloadLinks.push(dlLink);
            }
        });

        return downloadLinks.length > 0 ? downloadLinks : null;
    } catch (err) {
        console.error("Error di getDownloadSource:", err.message);
        return null;
    }
};

(async () => {
    try {
        console.log(chalk.cyan('- - SGBTEAM - -\nLayarkaca21 Get Direct Link\n- - SGBTEAM - -'));

        while (true) {
            try {
                const judul = readlineSync.question(chalk.yellow("Masukkan judul film: "));
                const startGetJudul = await getJudul(judul);

                if (!startGetJudul || startGetJudul.films.length === 0) {
                    console.log(chalk.red('Film tidak ditemukan.'));
                    continue;
                }

                console.log(chalk.cyan('\nHasil Pencarian:'));
                startGetJudul.films.forEach((film, i) => {
                    console.log(`${i + 1}. ${chalk.yellow(film.title)}`);
                });

                const pilih = readlineSync.question(chalk.yellow("\nPilih film (nomor): "));
                const filmDipilih = startGetJudul.films[pilih - 1];

                if (!filmDipilih) {
                    console.log(chalk.red('Pilihan tidak valid.'));
                    continue;
                }

                console.log(`\n${chalk.cyan('Judul:')} ${chalk.yellow(filmDipilih.title)}`);
                console.log(`${chalk.cyan('Link:')} ${chalk.yellow(filmDipilih.link)}`);

                const benar = readlineSync.question(chalk.yellow("\nApakah judul ini benar? [y/n]: "));
                if (benar.toLowerCase() === 'y') {
                    console.log(chalk.green('[GET] => Mencari tautan unduhan...'));
                    const downloadLinks = await getDownloadSource(filmDipilih.link);

                    if (!downloadLinks || downloadLinks.length === 0) {
                        console.log(chalk.red('Tautan unduhan tidak ditemukan.'));
                    } else {
                        console.log(chalk.green(`\n[SUCCESS] => Tautan unduhan:`));
                        downloadLinks.forEach((link, i) => {
                            console.log(`${i + 1}. ${chalk.yellow(link)}`);
                        });
                    }
                } else {
                    console.log('Silakan cari lagi.');
                }
            } catch (err) {
                console.log(chalk.red('Error:', err.message));
            }
        }
    } catch (err) {
        console.log(chalk.red('Error fatal:', err.message));
    }
})();
