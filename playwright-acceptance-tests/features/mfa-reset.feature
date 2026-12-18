Feature: The MFA reset process.
  Begins in Authentication, when a user initiates an MFA reset
  they are redirected to Identity to determine their verification status. Identity verifies
  whether the user is classified as authentication-only or identity-verified.

# ************************* SMS Section *************************
  Scenario: SMS User selects SMS OTP for MFA reset after successful identity verification
    Given a user does not have an authenticated session
    When the user comes from the stub relying party with default options and is taken to the "Create your GOV.UK One Login or sign in" page
    And the user selects sign in
    And the user enters an email address of an existing account
    And the user enters a correct password and has sms mfa
    And the user clicks details with text "Problems with the code?"
    And the IPV journey becomes available
    And the user clicks link "check if you can change how you get security codes"
    Then the user is taken to the "IPV stub" page
    When the user clicks the continue button
    Then the user is taken to the "How do you want to get security codes" page
    When the user chooses text message to get security codes
    And the user enters their mobile phone number
    And the user enters the correct six digit security code from their phone for MFA reset
    Then the user is taken to the "You’ve changed how you get security codes" page
    When the user clicks the continue button
    Then the user is returned to the service

  Scenario: AUTH app User selects SMS OTP for MFA reset after successful identity verification
    Given a user does not have an authenticated session
    When the user comes from the stub relying party with default options and is taken to the "Create your GOV.UK One Login or sign in" page
    And the user selects sign in
    And the user enters an email address of an existing account
    And the user enters a correct password and has auth app mfa
    And the user clicks details with text "I do not have access to the authenticator app"
    And the IPV journey becomes available
    And the user clicks link "check if you can change how you get security codes"
    When the user clicks the continue button
    Then the user is taken to the "How do you want to get security codes" page
    When the user chooses text message to get security codes
    And the user enters their mobile phone number
    And the user enters the correct six digit security code from their phone for MFA reset
    Then the user is taken to the "You’ve changed how you get security codes" page
    When the user clicks the continue button
    Then the user is returned to the service

# ************************* AUTH APP Section *************************
  Scenario: AUTH app User selects Authenticate app for MFA reset after successful identity verification
    Given a user does not have an authenticated session
    When the user comes from the stub relying party with default options and is taken to the "Create your GOV.UK One Login or sign in" page
    And the user selects sign in
    And the user enters an email address of an existing account
    And the user enters a correct password and has auth app mfa
    And the user clicks details with text "I do not have access to the authenticator app"
    And the IPV journey becomes available
    And the user clicks link "check if you can change how you get security codes"
    When the user clicks the continue button
    Then the user is taken to the "How do you want to get security codes" page
    When the user chooses auth app to get security codes
    Then the user is taken to the "Set up an authenticator app" page
    When the user adds the secret key on the screen to their auth app
    And the user enters the correct security code from their auth app
    Then the user is taken to the "You’ve changed how you get security codes" page
    When the user clicks the continue button
    Then the user is returned to the service

  Scenario: SMS User selects Authenticate app for MFA reset after successful identity verification
    Given a user does not have an authenticated session
    When the user comes from the stub relying party with default options and is taken to the "Create your GOV.UK One Login or sign in" page
    And the user selects sign in
    And the user enters an email address of an existing account
    And the user enters a correct password and has sms mfa
    And the user clicks details with text "Problems with the code?"
    And the IPV journey becomes available
    And the user clicks link "check if you can change how you get security codes"
    When the user clicks the continue button
    Then the user is taken to the "How do you want to get security codes" page
    When the user chooses auth app to get security codes
    Then the user is taken to the "Set up an authenticator app" page
    When the user adds the secret key on the screen to their auth app
    And the user enters the correct security code from their auth app
    Then the user is taken to the "You’ve changed how you get security codes" page
    When the user clicks the continue button
    Then the user is returned to the service

# ************************* Negative tests when for unsuccessful IPV responses **********************
  Scenario Outline: AUTH App User chooses to reset their MFA but are unsuccessful in identity verification test
    Given a user does not have an authenticated session
    When the user comes from the stub relying party with default options and is taken to the "Create your GOV.UK One Login or sign in" page
    And the user selects sign in
    And the user enters an email address of an existing account
    And the user enters a correct password and has auth app mfa
    And the user enters an incorrect auth app security code that the backend rejects without locking the account
    And the user clicks details with text "I do not have access to the authenticator app"
    And the IPV journey becomes available
    And the identity verification result is "<IPV Response>"
    And the user clicks link "check if you can change how you get security codes"
    Then the user is taken to the "IPV stub" page
    When the user clicks the continue button
    Then the user is taken to the "You cannot change how you get security codes" page
    And the URL has suffix "cannot-change-security-codes-identity-fail"
    When the user selects radio button "Try entering a security code again with the method you already have set up"
    And the user clicks the continue button
    Then the user is taken to the "Enter the 6 digit security code shown in your authenticator app" page
    When the user enters the correct security code from their auth app
    And the user dismisses the passkey registration page if present
    Then the user is returned to the service
    Examples:
      | IPV Response           |
      | Identity check failed  |
      | Identity did not match |
