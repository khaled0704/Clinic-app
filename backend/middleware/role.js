function requireRole(...roles){
    return(req,res,next)=>{
        if(!roles.includes(req.user.role)){
            return res.status(403).json({error: 'Not allowed'});
        }
        next();
    };
}

module.exports = requireRole;