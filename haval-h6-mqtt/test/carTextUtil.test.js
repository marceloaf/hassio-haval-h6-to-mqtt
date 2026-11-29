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


const mapSandbox = { module: { exports: {} } };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../map.js'), 'utf8'), mapSandbox);
const { sensorTopics } = mapSandbox.module.exports;
const tireMappings = [
    ['2101002', 'pressao_do_pneu_dianteiro_direito', 'temperatura_do_pneu_dianteiro_direito'],
    ['2101001', 'pressao_do_pneu_dianteiro_esquerdo', 'temperatura_do_pneu_dianteiro_esquerdo'],
    ['2101004', 'pressao_do_pneu_traseiro_direito', 'temperatura_do_pneu_traseiro_direito'],
    ['2101003', 'pressao_do_pneu_traseiro_esquerdo', 'temperatura_do_pneu_traseiro_esquerdo'],
];

for (const [code, pressureKey, temperatureKey] of tireMappings) {
    test('pressure sensor and alert agree to two decimals: ' + pressureKey, () => {
        const topic = sensorTopics[code];
        for (const [kpa, psi, alert] of [
            [240, 34.81, true], [242, 35.1, false], [250, 36.26, false],
            [268, 38.87, false], [269, 39.02, true], [270, 39.16, true],
        ]) {
            const published = vm.runInNewContext(topic.formula, { value: String(kpa) });
            assert.equal(published, psi);
            const status = { vidro_dianteiro_esquerdo: { value: '0', state_closed: '0' } };
            for (const [otherCode, otherPressure, otherTemperature] of tireMappings) {
                status[otherPressure] = { ...sensorTopics[otherCode], value: '250' };
                status[otherTemperature] = { value: '20', unit: '°C' };
            }
            status[pressureKey].value = String(kpa);
            const result = getVehicleStatusHardAnalysis(JSON.stringify(status));
            assert.equal(result, alert
                ? 'TIRE_PRESSURE@' + topic.description + '@' + psi + '@20°C\nTIRE_PRESSURE_DEFAULTS@35@39'
                : 'NO_ALERTS');
        }
    });
}

test('pressure range wording does not present integration thresholds as manufacturer advice', () => {
    assert.equal(sandbox.module.exports.UserMessages('text').TIRE_PRESSURE_DEFAULTS(35, 39),
        'A faixa de pressão considerada aceitável é entre 35 e 39 psi.');
});

