# Medical billing workload calculator

**Actigy BPO estimates a 300-hour difference per 1,000 claim status inquiries when comparing manual with fully electronic processing.** Starting with partially electronic inquiries reduces the difference to **50 hours**. Both estimates use the same historical US medical provider averages from the 2024 CAQH Index.

[Open the Actigy BPO online calculator](https://actigy.com/resources/medical-billing-time-per-transaction/) · [View the CSV](billing-time-by-channel.csv) · [Download ZIP](https://github.com/ActigyBPO/medical-billing-workload-calculator/archive/refs/heads/main.zip)

**Run offline.** Open [calculator.html](calculator.html) from the extracted folder in a browser. Choose a task to load its historical times. Inputs stay on your device. Use aggregate counts only.

## Where does the sixfold difference come from?

A manual inquiry took 25 minutes on average. A partially electronic inquiry took 10 minutes and a fully electronic inquiry took 7. Applying the manual time to an existing portal workflow would overstate the modeled opportunity sixfold.

| Starting mix for 1,000 status checks | Current hours | Fully electronic hours | Difference before rework |
| --- | ---: | ---: | ---: |
| 1,000 manual | 416.67 | 116.67 | 300.00 |
| 1,000 partially electronic | 166.67 | 116.67 | 50.00 |
| 250 manual and 750 partially electronic | 229.17 | 116.67 | 112.50 |

In the mixed example, 50 new exceptions at 15 minutes each consume 12.5 of the 112.5 hours. That leaves **100 modeled hours**. At 450 exceptions the same process breaks even. At 500 it takes 12.5 hours longer.

## How to model a billing workflow

1. Select one task and enter its total volume. Enter manual and partial counts. The remaining items count as electronic.
2. Enter only the additional exceptions created by the change. Exclude rework already included in the observed times.
3. Replace the historical minutes with local measurements if available. Changing the task clears those overrides. Export the inputs and results as CSV.

```text
current minutes = manual count × manual time + partial count × partial time
                  + electronic count × electronic time
future minutes  = total count × electronic time + new exceptions × extra time
hours released  = (current minutes − future minutes) / 60
```

The model preserves negative results and rounds only for presentation and export. Staff hours describe handling time. Realizing a financial saving would also depend on staffing, software cost and how much time can be reassigned.

## Data and limitations

Actigy BPO calculated the extra hours per 1,000 transactions in the [eight-task dataset](billing-time-by-channel.csv) from the [2024 CAQH Index, medical provider table, printed page 66](https://www.caqh.org/hubfs/Index/2024%20Index%20Report/CAQH_IndexReport_2024_FINAL.pdf#page=71). The weighted averages reflect **2023 activity**. The report rounds times to minutes. It gives no partial-channel time for claim submission, attachments or claim payment. Those CSV cells are blank. A positive partial count for any of these tasks requires a local estimate.

The [Actigy BPO analysis](https://actigy.com/resources/medical-billing-time-per-transaction/) also compares eligibility and benefit verification with status checks. Starting from a partial workflow, eligibility offers four minutes per item versus three for status inquiries. The priority reverses when both start manually.

## Related billing workflows

Apply the model separately to [medical billing queues](https://actigy.com/services/medical-billing-outsourcing/), [prior authorization support](https://actigy.com/services/prior-authorization-outsourcing/) and [payment posting](https://actigy.com/services/payment-posting-services/). A remittance and a payment can generate different work. Check the unit before combining hours.

## Reproduce and cite

With Node.js 20 or later, run `node --test calculator.test.mjs` from the extracted folder. The [tests](calculator.test.mjs) run the calculation code embedded in the HTML and check the CSV. No packages are required.

Actigy BPO (2026). *Medical billing workload calculator*, version 1.0.0, December 25. [Citation metadata](CITATION.cff) · [Permanent link to this dataset](https://github.com/ActigyBPO/medical-billing-workload-calculator/blob/ea797a2d7e3488e2bc78944e632d1df9c2882c66/billing-time-by-channel.csv)

Credit CAQH for the underlying time estimates and Actigy BPO for the workload calculation. Include the channel mix and rework assumptions.
