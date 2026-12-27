import { useState } from 'react';
import Section from '../../components/ui/Section.jsx';
const ACT = [['Little or no exercise', 1.2], ['Light (1-3 days a week)', 1.375], ['Moderate (3-5 days a week)', 1.55], ['Heavy (6-7 days a week)', 1.725]];
const band = (b) => (b < 18.5 ? 'Underweight' : b < 25 ? 'Healthy range' : b < 30 ? 'Overweight' : 'Obese range');
export default function Calculator() {
  const [f, setF] = useState({ sex: 'male', age: '', height: '', weight: '', act: 1.375 });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const [age, h, w] = [+f.age, +f.height, +f.weight];
  const ok = age >= 15 && age <= 90 && h >= 120 && h <= 230 && w >= 30 && w <= 250;
  const bmi = ok ? w / (h / 100) ** 2 : 0;
  const kcal = ok ? Math.round((10 * w + 6.25 * h - 5 * age + (f.sex === 'male' ? 5 : -161)) * f.act) : 0;
  return (
    <Section id="calculator" title="BMI and calorie calculator" note="A quick estimate for guidance. It is not medical advice.">
      <div className="card calc">
        <div className="calc-grid">
          <label>Sex<select value={f.sex} onChange={set('sex')}><option value="male">Male</option><option value="female">Female</option></select></label>
          <label>Age<input inputMode="numeric" value={f.age} onChange={set('age')} placeholder="years" /></label>
          <label>Height<input inputMode="decimal" value={f.height} onChange={set('height')} placeholder="cm" /></label>
          <label>Weight<input inputMode="decimal" value={f.weight} onChange={set('weight')} placeholder="kg" /></label>
          <label className="wide">Activity<select value={f.act} onChange={set('act')}>{ACT.map(([n, v]) => <option key={v} value={v}>{n}</option>)}</select></label>
        </div>
        {ok ? (
          <div className="calc-out">
            <p><b>{bmi.toFixed(1)}</b> BMI · {band(bmi)}</p>
            <p><b>{kcal}</b> calories a day to maintain weight</p>
            <p className="note">To lose about 0.5 kg a week: around {Math.max(1200, kcal - 500)}. To gain: around {kcal + 300}.</p>
          </div>
        ) : <p className="note calc-out">Enter your age, height and weight to see the result.</p>}
      </div>
    </Section>
  );
}
