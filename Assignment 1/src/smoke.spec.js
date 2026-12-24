import {test,expect} from '@playwright/test';
test('application is reachable',async({page,request})=>{
 await page.goto('/');
 await expect(page.getByRole('heading',{name:'Your bookmarks',exact:true})).toBeVisible();
 const health=await request.get('/api/health');
 expect(health.ok()).toBeTruthy();
 // Add your own requirement-based cases and record actual outcomes.
});
