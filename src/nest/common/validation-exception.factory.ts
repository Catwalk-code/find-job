import { BadRequestException } from "@nestjs/common";
import type { ValidationError } from "class-validator";

const fieldLabels: Record<string, string> = {
  address: "адрес",
  comment: "комментарий",
  companyId: "ID компании",
  companyName: "название компании",
  coverLetter: "сопроводительное письмо",
  description: "описание",
  desiredPosition: "желаемая должность",
  email: "email",
  experience: "опыт работы",
  firstName: "имя",
  isActive: "активность",
  isPrimary: "основное резюме",
  isRemote: "удалённый формат",
  keySkills: "ключевые навыки",
  lastName: "фамилия",
  location: "местоположение",
  name: "название",
  password: "пароль",
  phone: "телефон",
  rating: "оценка",
  resumeId: "ID резюме",
  role: "роль",
  salaryFrom: "нижняя граница зарплаты",
  salaryTo: "верхняя граница зарплаты",
  skills: "навыки",
  status: "статус",
  text: "комментарий",
  title: "название",
  type: "тип",
  vacancyId: "ID вакансии",
  website: "сайт",
  workExperience: "опыт работы",
};

function label(property: string) {
  return fieldLabels[property] ?? property;
}

function localizedConstraint(
  property: string,
  constraint: string,
  message: string,
) {
  const field = label(property);

  switch (constraint) {
    case "isEmail":
      return `Поле ${field} должно содержать корректный адрес электронной почты.`;
    case "isString":
      return `Поле ${field} должно быть строкой.`;
    case "isNotEmpty":
      return `Поле ${field} не должно быть пустым.`;
    case "maxLength": {
      const max = message.match(/equal to (\d+)/i)?.[1];
      return max
        ? `Поле ${field} должно содержать не более ${max} символов.`
        : `Поле ${field} слишком длинное.`;
    }
    case "minLength": {
      const min = message.match(/equal to (\d+)/i)?.[1];
      return min
        ? `Поле ${field} должно содержать не менее ${min} символов.`
        : `Поле ${field} слишком короткое.`;
    }
    case "min": {
      const min = message.match(/less than (\d+)/i)?.[1];
      return min
        ? `Значение поля ${field} должно быть не меньше ${min}.`
        : `Значение поля ${field} меньше допустимого.`;
    }
    case "max": {
      const max = message.match(/greater than (\d+)/i)?.[1];
      return max
        ? `Значение поля ${field} должно быть не больше ${max}.`
        : `Значение поля ${field} больше допустимого.`;
    }
    case "isInt":
      return `Поле ${field} должно быть целым числом.`;
    case "isNumber":
      return `Поле ${field} должно быть числом.`;
    case "isBoolean":
      return `Поле ${field} должно иметь логическое значение.`;
    case "isEnum":
    case "isIn":
      return `Поле ${field} содержит недопустимое значение.`;
    default:
      return `Поле ${field} заполнено некорректно.`;
  }
}

function validationMessages(errors: ValidationError[]): string[] {
  return errors.flatMap((error) => {
    const ownMessages = Object.entries(error.constraints ?? {}).map(
      ([constraint, message]) =>
        localizedConstraint(error.property, constraint, message),
    );
    return [...ownMessages, ...validationMessages(error.children ?? [])];
  });
}

function validationFields(
  errors: ValidationError[],
  parentPath = "",
): string[] {
  return errors.flatMap((error) => {
    const path = parentPath
      ? `${parentPath}.${error.property}`
      : error.property;
    const ownField = Object.keys(error.constraints ?? {}).length ? [path] : [];
    return [...ownField, ...validationFields(error.children ?? [], path)];
  });
}

export function validationExceptionFactory(errors: ValidationError[]) {
  const messages = validationMessages(errors);
  const fields = [...new Set(validationFields(errors))];
  return new BadRequestException({
    message: messages.length ? messages : ["Некорректные данные запроса."],
    field: fields,
  });
}
