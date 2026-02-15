# TODO: Add Validations to Signup Page

## Approved Plan
- Strengthen password validation: Require at least 8 characters, including one uppercase, one lowercase, one number, and one special character.
- Add phone number validation: Ensure it's a 10-digit number (if provided).
- Keep existing email format validation.

## Steps to Complete
- [ ] Update validateForm function in Signup.js to implement stronger password validation.
- [ ] Add phone number validation in validateForm function (note: phoneNumber input not currently in the form UI; validation added for future use).
- [ ] Test the updated validations to ensure they work correctly for new signups without affecting existing accounts.
