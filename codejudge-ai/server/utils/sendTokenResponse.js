/**
 * Signs a JWT for the given user, sets it as an httpOnly cookie
 * (useful for SSR/CSRF-safe flows) AND returns it in the JSON body
 * (used by the SPA, which stores it in localStorage). Supporting
 * both keeps the API flexible without over-engineering.
 */
const sendTokenResponse = (user, statusCode, res, message) => {
  const token = user.getSignedJwtToken();

  const cookieExpireDays = Number(process.env.JWT_COOKIE_EXPIRE) || 7;
  const cookieOptions = {
    expires: new Date(Date.now() + cookieExpireDays * 24 * 60 * 60 * 1000),
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
  };

  res
    .status(statusCode)
    .cookie('token', token, cookieOptions)
    .json({
      success: true,
      message,
      token,
      user,
    });
};

module.exports = sendTokenResponse;
