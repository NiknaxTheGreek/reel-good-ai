import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
const movie={id:'tt1375666',title:'Inception',year:'2010',genre:'Sci-Fi',rating:8.8,posterUrl:'',plot:'A dream heist.',runtime:'148 min'};
test.beforeEach(async({page})=>{
 await page.route('**/api/movies?*',async route=>{const p=new URL(route.request().url()).searchParams;await route.fulfill({json:p.has('id')?{movie}:{movies:[movie],total:1}});});
 await page.route('**/api/recommend',async route=>{await route.fulfill({json:{results:[{movie,reason:'A thoughtful science-fiction film.'}],notice:''}});});
});
async function audit(page:import('@playwright/test').Page){
 const results=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
 expect(results.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target)}))).toEqual([]);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
}
test('catalogue, search and movie details',async({page})=>{await page.goto('/');await expect(page.getByRole('heading',{level:1})).toBeVisible();await page.getByRole('searchbox').fill('Inception');await page.getByRole('button',{name:'Search'}).click();await expect(page.getByRole('heading',{name:'Search results'})).toBeVisible();await audit(page);await page.getByRole('link',{name:'View Inception'}).click();await expect(page.getByRole('heading',{name:'Inception',exact:true})).toBeVisible();await audit(page);});
test('individual and group recommendations, plus sign-in guard',async({page})=>{await page.goto('/pick-a-movie');await page.getByLabel('What are you in the mood for?').fill('Thoughtful sci-fi');await page.getByRole('button',{name:'Find movies'}).click();await expect(page.getByRole('link',{name:'View Inception'})).toBeVisible();await audit(page);await page.getByRole('radio',{name:/Watch Together/}).check();await page.getByLabel('Viewer 1').fill('Sci-fi');await page.getByLabel('Viewer 2').fill('Thriller');await page.getByRole('button',{name:'Find movies'}).click();await expect(page.getByText('A thoughtful science-fiction film.',{exact:false})).toBeVisible();await audit(page);await page.getByRole('radio',{name:/For You/}).check();await expect(page.getByText(/Sign in to receive recommendations/)).toBeVisible();await audit(page);});
test('keyboard focus and provider error recovery',async({page})=>{await page.goto('/pick-a-movie');await page.keyboard.press('Tab');await expect(page.getByRole('link',{name:'Skip to main content'})).toBeFocused();await page.keyboard.press('Enter');await expect(page.locator('main')).toBeFocused();await page.route('**/api/recommend',route=>route.fulfill({status:503,json:{error:'Provider unavailable'}}));await page.getByLabel('What are you in the mood for?').fill('Mystery');await page.getByRole('button',{name:'Find movies'}).click();await expect(page.getByRole('alert')).toHaveText('Provider unavailable');await audit(page);});
