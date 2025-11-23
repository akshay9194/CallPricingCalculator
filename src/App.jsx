import React, { useState, useMemo } from 'react'
import { LineChart, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import './index.css'

const DEFAULT_COST_PER_MIN = 0.10
const DEFAULT_DID_MONTHLY = 50

export default function App(){
  const [costPerMin, setCostPerMin] = useState(DEFAULT_COST_PER_MIN)
  const [didMonthly, setDidMonthly] = useState(DEFAULT_DID_MONTHLY)
  const [usageSamples, setUsageSamples] = useState([500,1000,2000])
  const defaultPlans = [
    { id:1, name:'Starter', price:49, included:300, overage:0.35 },
    { id:2, name:'Balanced', price:99, included:800, overage:0.5 },
    { id:3, name:'High Volume', price:299, included:3000, overage:0.25 },
    { id:4, name:'Your Plan', price:99, included:500, overage:0.75 }
  ]
  const [plans, setPlans] = useState(defaultPlans)
  const [newPlan, setNewPlan] = useState({ name:'', price:0, included:0, overage:0 })

  function addPlan(){
    const id = Date.now()
    setPlans(p => [...p, { id, ...newPlan, price:Number(newPlan.price), included:Number(newPlan.included), overage:Number(newPlan.overage) }])
    setNewPlan({ name:'', price:0, included:0, overage:0 })
  }
  function removePlan(id){
    setPlans(p => p.filter(pl => pl.id !== id))
  }

  const calcForPlan = (plan, usage) => {
    const usageCost = Math.max(0, usage - plan.included) * plan.overage
    const revenue = plan.price + usageCost
    const variableCost = usage * Number(costPerMin)
    const totalCost = Number(didMonthly) + variableCost
    const profit = revenue - totalCost
    const profitPerMin = profit / Math.max(1, usage)
    return { usage, revenue, totalCost, profit, profitPerMin }
  }

  const tableData = useMemo(() => {
    return plans.map(plan => {
      const usages = usageSamples.map(u => calcForPlan(plan, u))
      return { plan, usages }
    })
  }, [plans, usageSamples, costPerMin, didMonthly])

  const chartData = useMemo(() => {
    return usageSamples.map(u => {
      const row = { usage: u }
      plans.forEach(p => { row[p.name] = calcForPlan(p, u).profit })
      return row
    })
  }, [plans, usageSamples, costPerMin, didMonthly])

  return (
    <div className="container">
      <header>
        <h1>Jobsy Voice — Interactive Pricing Calculator</h1>
        <p>Adjust cost assumptions and plan parameters. See revenue, cost, profit and break-evens for chosen usage levels.</p>
      </header>

      <section className="controls">
        <div className="card">
          <h3>Actual Cost Inputs</h3>
          <label>Variable cost per minute ($)</label>
          <input type="number" step="0.01" value={costPerMin} onChange={(e)=>setCostPerMin(Number(e.target.value))} />
          <label>Monthly DID (fixed) $</label>
          <input type="number" step="1" value={didMonthly} onChange={(e)=>setDidMonthly(Number(e.target.value))} />
        </div>

        <div className="card">
          <h3>Usage Points</h3>
          {usageSamples.map((u,i)=>(
            <div key={i} className="usage-row">
              <label>Usage #{i+1}</label>
              <input type="number" value={u} onChange={(e)=>setUsageSamples(prev=>prev.map((v,idx)=>idx===i?Number(e.target.value):v))} />
            </div>
          ))}
        </div>

        <div className="card">
          <h3>Add Custom Plan</h3>
          <input placeholder="Name" value={newPlan.name} onChange={(e)=>setNewPlan({...newPlan, name:e.target.value})} />
          <input placeholder="Monthly price $" type="number" value={newPlan.price} onChange={(e)=>setNewPlan({...newPlan, price:e.target.value})} />
          <input placeholder="Included minutes" type="number" value={newPlan.included} onChange={(e)=>setNewPlan({...newPlan, included:e.target.value})} />
          <input placeholder="Overage $/min" type="number" value={newPlan.overage} onChange={(e)=>setNewPlan({...newPlan, overage:e.target.value})} />
          <button onClick={addPlan}>Add Plan</button>
        </div>
      </section>

      <section className="table-section">
        <h2>Plans Summary (profit @ usages)</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Plan</th>
                {usageSamples.map((u,i)=><th key={i}>Usage {u} min</th>)}
              </tr>
            </thead>
            <tbody>
              {tableData.map(({plan, usages})=>(
                <tr key={plan.id}>
                  <td className="plan-cell">
                    <div className="plan-name">{plan.name}</div>
                    <div className="plan-sub">${plan.price} / {plan.included} min incl / ${plan.overage}/min</div>
                    <button className="remove" onClick={()=>removePlan(plan.id)}>Remove</button>
                  </td>
                  {usages.map((u,idx)=>(
                    <td key={idx}>
                      <div>Revenue: <strong>${u.revenue.toFixed(2)}</strong></div>
                      <div>Cost: <strong>${u.totalCost.toFixed(2)}</strong></div>
                      <div className={u.profit>=0? 'profit':'loss'}>Profit: ${u.profit.toFixed(2)}</div>
                      <div className="small">Profit / min: ${u.profitPerMin.toFixed(3)}</div>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="chart-section">
        <h2>Profit Chart</h2>
        <div className="chart-wrap">
          <ResponsiveContainer width="100%" height={320}>
            <LineChart data={chartData}>
              <XAxis dataKey="usage" />
              <YAxis />
              <Tooltip />
              <Legend />
              {plans.map((p, idx)=>(
                <Line key={p.id} type="monotone" dataKey={p.name} stroke={['#2563eb', '#ea580c', '#10b981', '#8b5cf6'][idx % 4]} dot={false} />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      <footer>
        <p>Tip: tweak <strong>Variable cost per minute</strong> and <strong>Monthly DID</strong> to reflect your actual carrier quotes.</p>
      </footer>
    </div>
  )
}
