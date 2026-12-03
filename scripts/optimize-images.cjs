const sharp = require('sharp');
const path = require('node:path');
const fs = require('node:fs/promises');

const imgsDir = path.resolve(__dirname, '../imgs');

const images = [
    {
        input: 'eletrotecnica-marinelli-site.jpg',
        output: 'marinelli',
        widths: [640, 1280],
        quality: 85
    },
    {
        input: 'canela-engenharia-site.webp',
        output: 'canela',
        widths: [640, 1280],
        quality: 85
    },
    {
        input: 'construir-com-aco-site.jpg',
        output: 'ferrobran',
        widths: [640, 1280],
        quality: 85
    },
    {
        input: 'foto-sobre-mim.jpeg',
        output: 'sobre-mim',
        widths: [480, 960],
        quality: 82
    }
];

async function optimizeImages() {

    const results = [];

    for (const image of images) {

        const input = path.join(imgsDir, image.input);
        const original = await fs.stat(input);

        for (const width of image.widths) {

            const filename = `${image.output}-${width}.webp`;
            const output = path.join(imgsDir, filename);

            const info = await sharp(input)
                .autoOrient()
                .resize({
                    width,
                    withoutEnlargement: true
                })
                .webp({
                    quality: image.quality,
                    effort: 6
                })
                .toFile(output);

            results.push({
                Arquivo: filename,
                Resolucao: `${info.width}x${info.height}`,
                Original_KiB: (original.size / 1024).toFixed(2),
                Otimizado_KiB: (info.size / 1024).toFixed(2),
                Reducao: `${(
                    (1 - info.size / original.size) * 100
                ).toFixed(1)}%`
            });

        }

    }

    console.table(results);

    console.log('\nOtimizacao de imagens concluida.');

}

optimizeImages().catch(error => {
    console.error('Erro na otimizacao:', error);
    process.exitCode = 1;
});     