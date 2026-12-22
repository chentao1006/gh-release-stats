const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const vm = require('node:vm');
const html = readFileSync(__dirname + '/index.html', 'utf8');
const code = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].at(-1)[1];
const elements = new Map();
function element(id) {
  if (!elements.has(id)) {
    const classes = new Set(['hidden']);
    elements.set(id, {value:'', attrs:{}, handlers:{}, getContext(){return {}}, setAttribute(k,v){this.attrs[k]=v}, addEventListener(k,fn){this.handlers[k]=fn}, classList:{add:x=>classes.add(x),remove:x=>classes.delete(x),contains:x=>classes.has(x),toggle(x,enabled){ if(enabled)classes.add(x);else classes.delete(x); }}});
  }
  return elements.get(id);
}
let rendered;
const ctx = vm.createContext({console, Date, document:{getElementById:element},window:{addEventListener(){}}, Chart: class {constructor(_, config){ rendered=config; this.options=config.options;} destroy(){} update(){} }});
ctx.Chart.Tooltip = {positioners:{}};
vm.runInContext(code, ctx);
const fixture = [
  {published_at:'2026-12-21T21:00:00Z',tag_name:'v1.3.7',assets:[{name:'app.dmg',download_count:13}]},
  {published_at:'2026-11-22T08:00:00Z',tag_name:'v1.3.5',assets:[{name:'app.dmg',download_count:72}]},
  {published_at:'2026-12-08T14:00:00Z',tag_name:'v1.3.6',assets:[{name:'app.dmg',download_count:93}]}
];
ctx.fixture=fixture;
const run = expr=>JSON.parse(JSON.stringify(vm.runInContext(expr,ctx)));
const data=run("processReleaseData(fixture,'2026-12-22')");
assert.deepEqual(data.map(x=>[x.tagName,x.periodDays,x.estimatedDailyDownloads]),[['v1.3.7',2,6.5],['v1.3.6',13,93/13],['v1.3.5',16,4.5]]);
vm.runInContext("releaseData=processReleaseData(fixture,'2026-12-22')",ctx);
const series=run("buildDateSeries(releaseData,'2026-11-21','2026-12-23')");
const rates=Object.fromEntries(series.dates.map((d,i)=>[d,series.points[i]?.rate??null]));
assert.equal(rates['2026-11-21'],null);
assert.equal(rates['2026-12-07'],4.5);
assert.equal(rates['2026-12-08'],93/13);
assert.equal(rates['2026-12-20'],93/13);
assert.equal(rates['2026-12-21'],6.5);
assert.equal(rates['2026-12-22'],6.5);
assert.equal(rates['2026-12-23'],null);
assert.equal(run("buildDateSeries(releaseData,'2026-12-12','2026-12-13')").points[0].rate,93/13);
ctx.fixture=[...fixture,{published_at:'2026-12-08T20:00:00Z',tag_name:'hotfix',assets:[{name:'app.dmg',download_count:13}]}];
const same=run("buildDateSeries(processReleaseData(fixture,'2026-12-22'),'2026-12-08','2026-12-08')");
assert.equal(same.points[0].rate,93/13+1);
assert.equal(same.points[0].tags.length,2);
element('startDate').value='2026-12-07';element('endDate').value='2026-12-22';
element('viewDate').handlers.click();
assert.equal(element('viewDate').attrs['aria-pressed'],'true');
assert.equal(element('dateRange').classList.contains('hidden'),false);
assert.equal(rendered.data.datasets[0].stepped,'after');
assert.equal(rendered.data.datasets[0].data[0],4.5);
assert.equal(rendered.data.datasets[0].data[1],93/13);
assert.equal(rendered.data.datasets[0].data.at(-1),6.5);
assert.equal(rendered.options.interaction.mode,'index');
assert.equal(rendered.options.interaction.intersect,false);
assert.equal(rendered.options.interaction.axis,'x');
assert.equal(rendered.options.plugins.tooltip.position,'cursor');
assert.equal(rendered.options.plugins.tooltip.yAlign,'center');
assert.equal(rendered.options.plugins.tooltip.caretPadding,12);
assert.equal(rendered.options.plugins.tooltip.callbacks.label({parsed:{y:93/13}}),'Est. daily downloads: 7.15');
assert.match(rendered.options.plugins.tooltip.callbacks.afterLabel({dataIndex:1})[0],/v1.3.6/);
assert.match(rendered.options.plugins.tooltip.callbacks.afterLabel({dataIndex:1})[1],/93 cumulative downloads \/ 13 days/);
const drawCalls=[];
const mockCanvas=Object.fromEntries(['save','setLineDash','beginPath','moveTo','lineTo','stroke','restore'].map(method=>[method,(...args)=>drawCalls.push([method,...args])]));
const crosshair=rendered.plugins.find(plugin=>plugin.id==='chartCrosshair');
crosshair.afterDatasetsDraw({getActiveElements:()=>[{element:{x:100}}],chartArea:{top:10,bottom:200,left:5,right:300},ctx:mockCanvas});
assert.deepEqual(drawCalls.find(call=>call[0]==='moveTo'),['moveTo',100,10]);
assert.deepEqual(drawCalls.find(call=>call[0]==='lineTo'),['lineTo',100,200]);
const count=drawCalls.length;
crosshair.afterDatasetsDraw({getActiveElements:()=>[],ctx:mockCanvas});
assert.equal(drawCalls.length,count);
const cursorPosition=ctx.Chart.Tooltip.positioners.cursor([{element:{x:3,y:9}}],{x:150,y:20});
assert.equal(cursorPosition.x,150);
assert.equal(cursorPosition.y,20);
assert.equal(ctx.Chart.Tooltip.positioners.cursor([], {x:150,y:20}),false);
console.log('PASS: hover without intersection, cursor-positioned tooltip, daily estimate, version and crosshair');
element('viewRelease').handlers.click();
assert.equal(element('viewRelease').attrs['aria-pressed'],'true');
assert.equal(element('dateRange').classList.contains('hidden'),true);
assert.equal(rendered.data.datasets.length,3);
assert.equal(rendered.options.interaction.mode,'index');
assert.equal(rendered.options.interaction.intersect,false);
assert.equal(rendered.options.interaction.axis,'x');
assert.equal(rendered.options.plugins.tooltip.position,'cursor');
assert.equal(rendered.options.plugins.tooltip.yAlign,'center');
assert.equal(rendered.options.plugins.tooltip.caretPadding,12);
assert.equal(rendered.plugins[0],crosshair);
assert.equal(run("buildDateSeries([], '2026-12-01','2026-12-01')").points[0],null);
console.log('PASS: date boundaries, partial range, same-day releases, missing days, chart view switching');

// The view is restored from local storage and saved on a user selection.
const storage = new Map();
ctx.localStorage = {getItem:key=>storage.get(key)??null,setItem:(key,value)=>storage.set(key,value)};
element('viewDate').handlers.click();
assert.equal(storage.get('gh_release_stats_chart_view'),'date');
vm.runInContext("chartView='release'; restoreChartView()",ctx);
assert.equal(vm.runInContext('chartView',ctx),'date');
assert.equal(element('viewDate').attrs['aria-pressed'],'true');
element('viewRelease').handlers.click();
assert.equal(storage.get('gh_release_stats_chart_view'),'release');
storage.set('gh_release_stats_chart_view','invalid');
vm.runInContext("restoreChartView()",ctx);
assert.equal(vm.runInContext('chartView',ctx),'release');
console.log('PASS: saved chart view, restored selection, safe default');

// Deep links, reload, manual search and browser back/forward.
(async function () {
    const events = {};
    let href = 'https://example.test/gh-release-stats/?repo=chentao1006%2Fbrowsync';
    let pushes = 0;
    const requests = [];
    ctx.URL = URL;
    ctx.window = {
        location: {get href(){return href;}},
        history: {pushState(_, __, url){href=String(url);pushes++;}},
        addEventListener(name, fn){events[name]=fn;}
    };
    ctx.requests = requests;
    ctx.alert = message => {throw Error(message);};
    vm.runInContext(`
        fetchReleases = async repo => { requests.push(repo); return fixture; };
        renderHistory = () => {};
        saveToHistory = () => {};
        updateTable = () => {};
        window.addEventListener('DOMContentLoaded', loadRepoFromURL);
        window.addEventListener('popstate', loadRepoFromURL);
    `,ctx);
    // Initial load and refresh never add a duplicate history entry.
    await events.DOMContentLoaded();
    assert.equal(requests.at(-1),'chentao1006/browsync');
    assert.equal(element('repoInput').value,'chentao1006/browsync');
    assert.equal(pushes,0);
    await events.DOMContentLoaded();
    assert.equal(pushes,0);
    await vm.runInContext("loadFromHistory('chentao1006/Sidey')",ctx);
    assert.equal(new URL(href).searchParams.get('repo'),'chentao1006/Sidey');
    assert.equal(pushes,1);
    element('repoInput').value='chentao1006/FluxMonitor';
    await vm.runInContext('trackReleases()',ctx);
    assert.equal(new URL(href).searchParams.get('repo'),'chentao1006/FluxMonitor');
    assert.equal(pushes,2);
    await vm.runInContext('trackReleases()',ctx);
    assert.equal(pushes,2);
    href='https://example.test/gh-release-stats/?repo=chentao1006%2Fbrowsync';
    await events.popstate();
    assert.equal(requests.at(-1),'chentao1006/browsync');
    assert.equal(pushes,2);
    const calls=requests.length;
    href='https://example.test/gh-release-stats/?repo=..%2F..';
    await events.popstate();
    assert.equal(requests.length,calls);
    assert.equal(element('chartSection').classList.contains('hidden'),true);
    console.log('PASS: URL restoration, manual and history selection, no duplicate entries, back/forward, invalid path');
})().catch(error=>{console.error(error);process.exitCode=1;});
