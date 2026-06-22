const roleCheck = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        status: false,
        message: "Unauthorized access!",
      });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        status: false,
        message: "Forbidden access !",
      });
    }

    next();
  };
};

module.exports = roleCheck;
