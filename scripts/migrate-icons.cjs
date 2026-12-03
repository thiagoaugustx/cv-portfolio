const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');

const packageDir = path.join(
    root,
    'node_modules',
    '@fortawesome',
    'fontawesome-free'
);

const htmlPath = path.join(root, 'index.html');
const cssPath = path.join(root, 'style.css');

let html = fs.readFileSync(htmlPath, 'utf8');
let css = fs.readFileSync(cssPath, 'utf8');

const families = ['solid', 'regular', 'brands'];

const dynamicIcons = {
    sun: ['sun', 'moon'],
    moon: ['sun', 'moon'],
    play: ['play', 'pause'],
    pause: ['play', 'pause']
};

const usedIcons = new Set();

let converted = 0;

function getSVG(family, name) {

    const file = path.join(
        packageDir,
        'svgs',
        family,
        `${name}.svg`
    );

    if (!fs.existsSync(file)) {
        throw new Error(`Icone nao encontrado: ${file}`);
    }

    usedIcons.add(`${family}/${name}`);

    return fs.readFileSync(file, 'utf8')
        .trim()
        .replace(
            /<svg\b/,
            `<svg aria-hidden="true" focusable="false" data-fa-icon="${name}"`
        );
}

html = html.replace(
    /<i\b([^>]*)>\s*<\/i>/gi,

    (original, attributes) => {

        if (attributes.includes('data-fa-svg')) {
            return original;
        }

        const match = attributes.match(
            /\bclass\s*=\s*["']([^"']+)["']/i
        );

        if (!match) return original;

        const classes = match[1].split(/\s+/);

        const family = families.find(
            item => classes.includes(`fa-${item}`)
        );

        if (!family) return original;

        const iconClass = classes.find(
            item =>
                item.startsWith('fa-') &&
                !families.includes(item.slice(3))
        );

        if (!iconClass) {
            throw new Error(`Icone invalido: ${original}`);
        }

        const name = iconClass.slice(3);

        const variants = family === 'solid'
            ? (dynamicIcons[name] || [name])
            : [name];

        const svgs = variants.map(
            icon => getSVG(family, icon)
        ).join('');

        const aria = /\baria-hidden\s*=/.test(attributes)
            ? ''
            : ' aria-hidden="true"';

        converted++;

        return `<i${attributes}${aria} data-fa-svg>${svgs}</i>`;
    }
);

// Remove somente os links do Font Awesome CDN.

html = html.replace(
    /<link\b[^>]*cdnjs\.cloudflare\.com\/ajax\/libs\/font-awesome\/[^>]*>/gi,
    ''
);

// Remove containers noscript que ficaram vazios.

html = html.replace(
    /<noscript>\s*<\/noscript>/gi,
    ''
);

const marker = '/* FONT AWESOME — SVG INLINE */';

if (!css.includes(marker)) {

    css += `

${marker}

[data-fa-svg] {
    display: inline-block;
    line-height: 1;
    font-style: normal;
}

[data-fa-svg] > svg[data-fa-icon] {
    display: inline-block;
    width: auto;
    height: 1em;
    max-width: none;
    fill: currentColor;
    vertical-align: -0.125em;
    flex-shrink: 0;
}

[data-fa-svg].fa-sun > svg[data-fa-icon="moon"],
[data-fa-svg].fa-moon > svg[data-fa-icon="sun"],
[data-fa-svg].fa-play > svg[data-fa-icon="pause"],
[data-fa-svg].fa-pause > svg[data-fa-icon="play"] {
    display: none;
}

/* FIM DO FONT AWESOME SVG */
`;

}

// Preserva as informacoes de licenca.

const license = [
    'LICENSE.txt',
    'LICENSE'
].map(name => path.join(packageDir, name))
    .find(file => fs.existsSync(file));

if (!license) {
    throw new Error('Licenca do Font Awesome nao encontrada.');
}

const licensesDir = path.join(root, 'licenses');

fs.mkdirSync(licensesDir, { recursive: true });

fs.copyFileSync(
    license,
    path.join(licensesDir, 'fontawesome-free.txt')
);

// Grava os arquivos somente apos validar os recursos.

fs.writeFileSync(htmlPath, html, 'utf8');
fs.writeFileSync(cssPath, css, 'utf8');

console.log(`\nIcones convertidos: ${converted}`);

console.table(
    [...usedIcons].sort().map(icon => ({
        Icone: icon
    }))
);

console.log('\nMigracao concluida.');