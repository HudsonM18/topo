const gradeColor = (grade) => {
  const num = parseFloat(grade.replace('5.', ''))
  if (isNaN(num)) return 'bg-slate-800 text-slate-300'
  if (num <= 9)  return 'bg-moss-900 text-moss-300'
  if (num <= 11) return 'bg-earth-900 text-earth-300'
  if (num <= 12) return 'bg-chalk-900 text-chalk-300'
  return 'bg-chalk-800 text-chalk-200'
}

export default function GradeChip({ grade }) {
  return (
    <span className={`inline-block font-mono text-xs font-semibold px-2 py-0.5 rounded-md tracking-tight ${gradeColor(grade)}`}>
      {grade}
    </span>
  )
}
