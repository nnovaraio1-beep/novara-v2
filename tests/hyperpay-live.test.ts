import {test} from "node:test";
import assert from "node:assert/strict";
import {amountJod,hyperpayConfigured,hyperpayOrigin,hyperpayProvider,verifiedDebit} from "../src/lib/payments/providers/hyperpay";
test("live payment stays disabled without explicit opt-in; test credentials do not enable live",async()=>{
 const before={...process.env};const original=globalThis.fetch;
 try{
 Object.assign(process.env,{PAYMENT_PROVIDER:"hyperpay",HYPERPAY_MODE:"live",HYPERPAY_LIVE_ENABLED:"false",HYPERPAY_ACCESS_TOKEN:"test-only",HYPERPAY_ENTITY_ID:"test-only"});delete process.env.HYPERPAY_LIVE_ACCESS_TOKEN;delete process.env.HYPERPAY_LIVE_ENTITY_ID;
 assert.equal(hyperpayConfigured(),false);
 process.env.HYPERPAY_LIVE_ENABLED="true";assert.equal(hyperpayConfigured(),false);
 Object.assign(process.env,{HYPERPAY_LIVE_ACCESS_TOKEN:"mock-live-token",HYPERPAY_LIVE_ENTITY_ID:"mock-live-entity"});assert.equal(hyperpayConfigured(),true);
 assert.equal(hyperpayOrigin(),"https://eu-prod.oppwa.com");
 globalThis.fetch=async(url,init)=>{assert.equal(String(url),"https://eu-prod.oppwa.com/v1/checkouts");const body=init?.body as URLSearchParams;assert.equal(body.get("amount"),"1.00");assert.equal(body.get("entityId"),"mock-live-entity");assert.equal(body.has("testMode"),false);assert.equal(body.has("customParameters[3DS2_enrolled]"),false);return Response.json({id:"mock-checkout",integrity:"sha256-abc="});};
 const session=await hyperpayProvider.createPaymentSession({orderId:"mock-order",amountFils:1000,currency:"JOD",customerEmail:"test@example.com",billing:{givenName:"Test",surname:"User",street1:"Example",city:"Amman",state:"Amman",postcode:"11118",country:"JO"},returnUrl:"https://example.com/ar/order/success?order=1&access=mock",cancelUrl:"https://example.com"});
 assert.equal(session.sessionId,"mock-checkout");assert.equal(amountJod(1000),"1.00");
 const expected={orderId:"mock-order",amountFils:1000,currency:"JOD"};const debit={id:"mock-transaction",merchantTransactionId:"mock-order",amount:"1.00",currency:"JOD",paymentBrand:"VISA",paymentType:"DB",result:{code:"000.000.000"}};
 assert.equal(verifiedDebit(debit,expected),true);assert.equal(verifiedDebit({...debit,amount:"2.00"},expected),false);assert.equal(verifiedDebit({...debit,result:{code:"000.100.110"}},expected),false);
 }finally{process.env=before;globalThis.fetch=original;}
});
