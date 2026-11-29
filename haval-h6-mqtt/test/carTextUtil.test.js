const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const sandbox = {
    module: { exports: {} },
    require(name) {
        if (name === 'axios') return { get() { throw new Error('Unexpected cloud request'); } };
        if (name === './utils') return { LogType: {}, printLog() {} };
        throw new Error('Unexpected dependency: ' + name);
    },
};
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../carTextUtil.js'), 'utf8'), sandbox);
const { getVehicleStatusHardAnalysis } = sandbox.module.exports;

for (const [km, remaining] of [
    [0, null], [205, null], [999, null], [1000, null], [10999, null],
    [11000, 2000], [11999, 1001], [12000, 1000], [12300, 700], [12999, 1],
    [13000, null], [23000, 2000], [24000, 1000], [46492, null],
    [47000, 2000], [48000, 1000], ['12000', 1000], ['--', null], [-1, null],
]) {
    test('service notice at odometer ' + km, () => {
        const result = getVehicleStatusHardAnalysis(JSON.stringify({
            vidro_dianteiro_esquerdo: { value: '0', state_closed: '0' },
            quilometragem_total: { value: km },
        }));
        assert.equal(result, remaining === null ? 'NO_ALERTS' : 'SERVICE_WITH_TOLERANCE@' + remaining);
    });
}

test('service correction preserves other vehicle alerts', () => {
    const result = getVehicleStatusHardAnalysis(JSON.stringify({
        vidro_dianteiro_esquerdo: { value: '1', state_closed: '0', description: 'vidro esquerdo' },
        quilometragem_total: { value: 205 },
    }));
    assert.equal(result, 'WINDOW_OPEN@vidro esquerdo');
});

test('add-on and npm lock versions agree', () => {
    const root = path.join(__dirname, '..');
    const config = JSON.parse(fs.readFileSync(path.join(root, 'config.json'), 'utf8'));
    const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
    const lock = JSON.parse(fs.readFileSync(path.join(root, 'package-lock.json'), 'utf8'));
    assert.equal(config.version, '1.0.9.4');
    assert.equal(pkg.version, config.version);
    assert.equal(lock.version, config.version);
    assert.equal(lock.packages[''].version, config.version);
});

