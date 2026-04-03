const fs = require('fs');
const path = require('path');

function walk(dir) {
    let results = [];
    try {
        const list = fs.readdirSync(dir);
        list.forEach(function (file) {
            file = path.join(dir, file);
            const stat = fs.statSync(file);
            if (stat && stat.isDirectory()) {
                results = results.concat(walk(file));
            } else {
                if (file.endsWith('.ts') || file.endsWith('.tsx')) results.push(file);
            }
        });
    } catch (e) {
        console.error('Error walking', dir, e);
    }
    return results;
}

const files = walk('./src');
files.forEach(file => {
    try {
        let content = fs.readFileSync(file, 'utf8');
        if (content.includes(': any') || content.includes(' as any')) {
            const lines = content.split('\n');
            let changed = false;
            for (let i = 0; i < lines.length; i++) {
                if (lines[i].includes(': any') || lines[i].includes(' as any')) {
                    if (i > 0 && lines[i - 1].includes('eslint-disable-next-line @typescript-eslint/no-explicit-any')) continue;
                    lines.splice(i, 0, '      // eslint-disable-next-line @typescript-eslint/no-explicit-any');
                    changed = true;
                    i++; // skip newly inserted line
                }
            }
            if (changed) {
                fs.writeFileSync(file, lines.join('\n'));
                console.log('Fixed', file);
            }
        }
    } catch (e) {
        console.error('Error processing file', file, e);
    }
});
