import CurrencySymbol from "../CurrencySymbol/CurrencySymbol";

function VacancySalary({ vacancy }) {
  const salaryFrom = Number(vacancy.salaryFrom ?? vacancy.salary) || 0;
  const salaryTo = Number(vacancy.salaryTo) || 0;
  const salary =
    salaryFrom > 0
      ? `${salaryFrom}${salaryTo > salaryFrom ? `–${salaryTo}` : ""}`
      : salaryTo > 0
        ? `до ${salaryTo}`
        : null;

  if (!salary) return "з/п не указана";

  return (
    <>
      {salary} <CurrencySymbol />
    </>
  );
}

export default VacancySalary;
