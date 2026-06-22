const Joi = require("joi");
const DEPARTMENTS = require("../constants/departments");

const employeeValidationSchema = Joi.object({
  firstName: Joi.string().trim().required().label("First Name"),

  lastName: Joi.string().trim().required().label("Last Name"),

  email: Joi.string().email().required().label("Email"),
  password: Joi.string().required().label("Password"),

  phone: Joi.string().required().label("Phone Number"),

  position: Joi.string().required().label("Position"),

  basicSalary: Joi.number().min(0).required().label("Basic Salary"),

  allowances: Joi.number().min(0).default(0).label("Allowances"),

  deductions: Joi.number().min(0).default(0).label("Deductions"),

  role: Joi.string()
    .valid("ADMIN", "EMPLOYEE")
    .default("EMPLOYEE")
    .label("role"),

  joinDate: Joi.date().required().label("Join Date"),

  bio: Joi.string().allow("").default("").label("Bio"),

  departments: Joi.string()
    .valid(...DEPARTMENTS)
    .required()
    .label("Departments"),
}).messages({
  "any.required": "{{#label}} is required",
  "string.empty": "{{#label}} cannot be empty",
  "string.email": "{{#label}} must be a valid email address",
  "number.base": "{{#label}} must be a number",
  "number.min": "{{#label}} cannot be negative",
  "date.base": "{{#label}} must be a valid date",
  "any.only": "{{#label}} contains an invalid value",
});

const employeeUpdateValidationSchema = Joi.object({
  firstName: Joi.string().trim(),
  lastName: Joi.string().trim(),
  email: Joi.string().email(),
  phone: Joi.string(),
  position: Joi.string(),
  basicSalary: Joi.number().min(0),
  allowances: Joi.number().min(0),
  deductions: Joi.number().min(0),
  employeeStatus: Joi.string().valid("ACTIVE", "INACTIVE"),
  role: Joi.string().valid("ADMIN", "EMPLOYEE"),
  bio: Joi.string().allow(""),
  departments: Joi.string().valid(...DEPARTMENTS),
})
  .min(1) // at least one field required
  .messages({
    "object.min": "At least one field is required for update",
  });

const leaveApplicationValidationSchema = Joi.object({
  type: Joi.string()
    .valid("SICK", "CASUAL", "ANNUAL")
    .required()
    .label("Leave Type"),

  startDate: Joi.date().required().label("Start Date"),

  endDate: Joi.date()
    .greater(Joi.ref("startDate"))
    .required()
    .label("End Date")
    .messages({
      "date.greater": "End Date must be after Start Date",
    }),

  reason: Joi.string().trim().min(5).max(500).required().label("Reason"),
});

const createPayslipSchema = Joi.object({
  employeeId: Joi.string().required(),

  month: Joi.number().integer().min(1).max(12).required(),

  year: Joi.number().integer().required(),

  basicSalary: Joi.number().min(0).required(),

  allowances: Joi.number().min(0).default(0),

  deductions: Joi.number().min(0).default(0)
});

module.exports = {
  employeeValidationSchema,
  employeeUpdateValidationSchema,
  leaveApplicationValidationSchema,
  createPayslipSchema
};
