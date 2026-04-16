const isStudent = (req, res, next) => {
  if (req.user && req.user.role === 'student') {
    next();
  } else {
    res.status(403).json({ message: 'Access denied: Students only' });
  }
};

const isAlumni = (req, res, next) => {
  if (req.user && req.user.role === 'alumni') {
    next();
  } else {
    res.status(403).json({ message: 'Access denied: Alumni only' });
  }
};

module.exports = { isStudent, isAlumni };
