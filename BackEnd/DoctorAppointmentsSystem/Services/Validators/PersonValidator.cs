using Domain.Models;
using FluentValidation;

namespace Services.Validators
{
    public class PersonValidator : AbstractValidator<Person>
    {
        public PersonValidator()
        {
            RuleFor(p => p.FirstName)
                .Cascade(CascadeMode.Stop)
                .NotEmpty().WithMessage("نام را وارد کنید.")
                .Matches(Shared.Authentication.RegisterDto.NamePattern).WithMessage("نام را با حروف فارسی یا انگلیسی وارد کنید.")
                .MaximumLength(100).WithMessage("نام باید حداکثر ۱۰۰ نویسه باشد.");

            RuleFor(p => p.LastName)
                .Cascade(CascadeMode.Stop)
                .NotEmpty().WithMessage("نام خانوادگی را وارد کنید.")
                .Matches(Shared.Authentication.RegisterDto.NamePattern).WithMessage("نام خانوادگی را با حروف فارسی یا انگلیسی وارد کنید.")
                .MaximumLength(100).WithMessage("نام خانوادگی باید حداکثر ۱۰۰ نویسه باشد.");

            RuleFor(p => p.Email)
                .NotEmpty()
                .EmailAddress()
                .WithMessage("یک نشانی ایمیل معتبر وارد کنید.");

            RuleFor(p => p.BirthDate)
                .NotEmpty()
                .Must(d => DateTime.Now.Year - d.Year >= 10)
                .WithMessage("برای ثبت‌نام باید دست‌کم ۱۰ سال داشته باشید.");

            RuleFor(p => p.PhoneNumber)
                .NotEmpty()
                .MaximumLength(11)
                .Matches(@"^0\d{10}$")
                .WithMessage("Invalid phone number");
        }
    }
}
