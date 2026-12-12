import assert from "node:assert/strict";
import {mkdir} from "node:fs/promises";
import {chromium,devices} from "playwright";
const origin=process.env.HEALTH_TEST_ORIGIN||"http://127.0.0.1:3000";
await mkdir("health-qa/consolidation",{recursive:true});const browser=await chromium.launch();
try{for(const [name,cfg] of [["desktop",{viewport:{width:1440,height:960}}],["iPhone",devices["iPhone 13"]],["Android",devices["Pixel 7"]],["tablet",devices["iPad Pro 11"]]]){
 const {defaultBrowserType,...settings}=cfg;const context=await browser.newContext({...settings,reducedMotion:"no-preference",recordVideo:{dir:"health-qa/consolidation/"+name+"/video"}});const page=await context.newPage();await page.goto(origin+"/");await page.locator("[data-living-intro]").waitFor();assert.equal(await page.locator("[data-daily-hub]").count(),1);assert.equal(await page.locator("[data-acquisition-promotion],[data-install-top-cta]").count(),0);
 await page.locator('[data-visual-mode="cinematic"]').waitFor();assert.equal(await page.getByText("Visual preferences",{exact:true}).count(),0);const expectedPhase=await page.evaluate(()=>{const h=new Date().getHours();return h>=5&&h<12?"morning":h>=12&&h<17?"afternoon":h>=17&&h<21?"evening":"night"});await page.locator('[data-day-phase="'+expectedPhase+'"]').waitFor();await page.evaluate(()=>localStorage.setItem("times-health-visual-preferences-v1",JSON.stringify({phase:"night",mode:"essential"})));await page.reload();await page.locator('[data-visual-mode="cinematic"][data-day-phase="'+expectedPhase+'"]').waitFor();await page.emulateMedia({reducedMotion:"reduce"});await page.locator('[data-visual-mode="essential"]').waitFor();assert.equal(await page.locator('[data-cinema-running="true"]').count(),0);await page.screenshot({path:"health-qa/consolidation/"+name+"/home.png",fullPage:true});
 if (name === "iPhone") {
  const launcher = page.getByRole("button", {name:"Open Buddhi assistant"});
  await launcher.click();
  const panel = page.getByRole("region", {name:"Buddhi health assistant"});
  await panel.getByLabel("Ask Buddhi").waitFor();
  await panel.getByRole("button", {name:"Half marathon training"}).click();
  const runningSource = panel.getByRole("link", {name:"NHS Couch to 5K"});
  await runningSource.waitFor();
  const openRunning = runningSource.locator("..").getByRole("link", {name:"Open feature"});
  assert.equal(await openRunning.getAttribute("href"), "/times-health/run");
  await panel.getByLabel("Ask Buddhi").press("Escape");
  await panel.waitFor({state:"detached"});
  await page.waitForFunction(() => document.activeElement?.getAttribute("aria-label") === "Open Buddhi assistant");

  await page.goto(origin + "/times-health/run");
  await launcher.waitFor();
  const request = page.request;
  const urgent = await request.post(origin + "/api/buddhi", {data:{question:"Chest pain and running"}});
  assert.equal(urgent.status(), 200);
  assert.equal(urgent.headers()["cache-control"], "no-store");
  const urgentReply = await urgent.json();
  assert.equal(urgentReply.mode, "urgent");
  assert.deepEqual(urgentReply.sources, []);
  const oversized = await request.post(origin + "/api/buddhi", {data:{question:"é".repeat(3000)}});
  assert.equal(oversized.status(), 413);
  const malformed = await request.post(origin + "/api/buddhi", {data:"{",headers:{"content-type":"application/json"}});
  assert.equal(malformed.status(), 400);
  await page.goto(origin + "/");
 }
 await page.getByRole("link",{name:"My Wellbeing",exact:true}).click();await page.locator("[data-wellbeing-companion]").waitFor();const personal=page.locator("[data-personal-care]");await personal.waitFor();await personal.getByRole("checkbox",{name:"Movement break",exact:true}).check();await personal.getByRole("button",{name:"Save reminder schedule",exact:true}).click();await personal.getByText("Preferences saved.",{exact:false}).waitFor();const reminders=page.waitForEvent("download");await personal.getByRole("button",{name:"Export reminders to calendar (.ics)",exact:true}).click();assert.equal((await reminders).suggestedFilename(),"times-health-reminders.ics");await personal.getByLabel("Systolic (mmHg)").fill("118");await personal.getByLabel("Diastolic (mmHg)").fill("78");await personal.getByRole("button",{name:"Save cuff reading",exact:true}).click();await personal.getByText("118/78 mmHg",{exact:true}).waitFor();await page.reload();await page.locator("[data-personal-care]").getByText("118/78 mmHg",{exact:true}).waitFor();await page.locator("[data-personal-care]").getByRole("button",{name:"Remove reading",exact:true}).click();await page.getByRole("button",{name:"Manage stress",exact:true}).click();await page.getByRole("link",{name:"Start a guided relaxation break"}).waitFor();await page.getByLabel("Or describe what you need").fill("I want to sleep better and exercise");await page.getByRole("button",{name:"Find relevant support"}).click();await page.getByRole("link",{name:"Explore yoga programmes"}).waitFor();await page.getByLabel("Or describe what you need").fill("chest pain");await page.getByRole("button",{name:"Find relevant support"}).click();await page.getByRole("heading",{name:"Seek immediate help"}).waitFor();await page.goto(origin+"/");await page.getByRole("link",{name:"Sign in or sign up",exact:true}).click();await page.locator("[data-account-experience]").waitFor();await page.getByRole("button",{name:"Sign up",exact:true}).click();await page.getByLabel("Mobile number (+91)",{exact:true}).waitFor();await page.getByLabel("Create four-digit PIN",{exact:true}).waitFor();await page.getByLabel("Confirm PIN",{exact:true}).waitFor();const authStatus=await (await page.request.get(origin+"/api/account")).json();if(!authStatus.configured){assert.equal(authStatus.signedIn,false);await page.getByText("Account service is temporarily unavailable.",{exact:false}).waitFor();assert.ok(await page.getByRole("button",{name:"Create account",exact:true}).isDisabled());}await page.locator("[data-account-experience]").getByRole("button",{name:"Sign in",exact:true}).first().click();await page.getByLabel("Four-digit PIN",{exact:true}).waitFor();await page.getByRole("link",{name:"Continue browsing without signing in"}).click();await page.locator("[data-daily-hub]").waitFor();const daily=page.locator("[data-activity-dashboard]");await daily.waitFor();await daily.getByRole("button",{name:"Log activity / edit goals"}).click();await daily.getByLabel("Steps (steps)",{exact:true}).fill("4200");await daily.getByLabel("Active calories (kcal)",{exact:true}).fill("210");await daily.getByRole("button",{name:"Save today\u0027s manual activity"}).click();await daily.getByText("4,200",{exact:false}).first().waitFor();await page.reload();await page.locator("[data-activity-dashboard]").getByText("4,200",{exact:false}).first().waitFor();await page.goto(origin+"/times-health/loosenup");const start=page.getByRole("button",{name:"Start two-minute break",exact:true});await start.click();await page.locator('[data-session-state="running"]').waitFor();assert.equal(await page.locator('[data-breath-active="true"]').count(),0);await page.getByRole("button",{name:"Pause",exact:true}).click();await page.locator('[data-session-state="paused"]').waitFor();await page.screenshot({path:"health-qa/consolidation/"+name+"/calm.png",fullPage:true});await context.close();console.log("PASS "+name+" automatic cinematic defaults, reduced motion, daily hub, pause and no acquisition");
}}finally{await browser.close()}
