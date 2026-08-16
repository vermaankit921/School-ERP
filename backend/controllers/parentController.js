const Parent = require('../models/Parent');

const Student = require('../models/Student');

const User = require('../models/User');

const bcrypt = require('bcryptjs');

const {
  sendEmail,
  templates,
} = require('../utils/emailService');

const {
  logActivity,
} = require('../utils/activityLogger');

// @desc    Create Parent

const createParent = async (req, res) => {

  try {

    console.log(
      'Create parent request:',
      req.body
    );

    const {

      name,

      email,

      password,

      phone,

      relation,

      occupation,

      annualIncome,

      address,

      emergencyContact,

      childrenIds,

    } = req.body;

    // Validation

    if (
      !name ||
      !email ||
      !password
    ) {

      return res.status(400).json({

        success: false,

        message:
          'Name, email and password are required',

      });

    }

    // Check existing user

    const existingUser =
      await User.findOne({
        email,
      });

    if (existingUser) {

      return res.status(400).json({

        success: false,

        message:
          'Parent with this email already exists',

      });

    }

    // Hash password

    const salt =
      bcrypt.genSaltSync(
        10
      );

    const hashedPassword =
      bcrypt.hashSync(
        password,
        salt
      );

    // Create user

    const user =
      await User.create({

        name,

        email,

        password:
          hashedPassword,

        role:
          'parent',

        phone:
          phone || '',

      });

    console.log(
      'User created:',
      user._id
    );

    // Create parent

    const parent =
      await Parent.create({

        user:
          user._id,

        relation:
          relation ||
          'father',

        occupation:
          occupation || '',

        annualIncome:
          annualIncome || 0,

        address:
          address || {},

        emergencyContact:
          emergencyContact || '',

        children:
          childrenIds || [],

      });

    console.log(
      'Parent created:',
      parent._id
    );

    // Link children

    if (
      childrenIds &&
      childrenIds.length > 0
    ) {

      await Student.updateMany(

        {

          _id: {

            $in:
              childrenIds,

          },

        },

        {

          $addToSet: {

            parents:
              parent._id,

          },

        }

      );

    }

    // Welcome email

    sendEmail({

      to: email,

      ...templates.welcome(

        name,

        'Parent',

        email,

        password

      ),

    }).catch((err) =>

      console.log(
        'Email failed:',
        err.message
      )

    );

    // Activity Log

    await logActivity({

      user:
        req.user.id,

      action:
        'Created parent',

      module:
        'parent',

      description: `Created parent: ${name} (${email})`,

      targetId:
        parent._id,

      targetType:
        'Parent',

      ipAddress:
        req.ip,

    });

    return res.status(201).json({

      success: true,

      message:
        'Parent created successfully',

      data:
        parent,

    });

  } catch (error) {

    console.error(
      'Create Parent Error:',
      error
    );

    return res.status(500).json({

      success: false,

      message:
        error.message,

    });

  }
};

// @desc    Get all parents

const getAllParents = async (
  req,
  res
) => {

  try {

    console.log(
      'Fetching all parents...'
    );

    const parents =
      await Parent.find().lean();

    console.log(
      `Found ${parents.length} parents`
    );

    const populatedParents =
      await Promise.all(

        parents.map(
          async (parent) => {

            try {

              const user =
                await User.findById(
                  parent.user
                )

                  .select(
                    '-password'
                  )

                  .lean();

              let children =
                [];

              if (
                parent.children &&
                parent.children
                  .length > 0
              ) {

                children =
                  await Student.find({

                    _id: {

                      $in:
                        parent.children,

                    },

                  })

                    .populate(
                      'user',
                      '-password'
                    )

                    .populate(
                      'class'
                    )

                    .lean();

              }

              return {

                ...parent,

                user:
                  user || null,

                children,

              };

            } catch (err) {

              console.error(

                'Error populating parent:',

                parent._id,

                err.message

              );

              return {

                ...parent,

                user: null,

                children: [],

              };

            }
          }
        )
      );

    return res.status(200).json({

      success: true,

      count:
        populatedParents.length,

      data:
        populatedParents,

    });

  } catch (error) {

    console.error(
      'Get All Parents Error:',
      error
    );

    return res.status(500).json({

      success: false,

      message:
        error.message,

    });

  }
};

// @desc    Get single parent

const getParent = async (
  req,
  res
) => {

  try {

    const parent =
      await Parent.findById(
        req.params.id
      ).lean();

    if (!parent) {

      return res.status(404).json({

        success: false,

        message:
          'Parent not found',

      });

    }

    const user =
      await User.findById(
        parent.user
      )

        .select(
          '-password'
        )

        .lean();

    let children = [];

    if (
      parent.children &&
      parent.children.length >
        0
    ) {

      children =
        await Student.find({

          _id: {

            $in:
              parent.children,

          },

        })

          .populate(
            'user',
            '-password'
          )

          .populate(
            'class'
          )

          .lean();

    }

    return res.status(200).json({

      success: true,

      data: {

        ...parent,

        user,

        children,

      },

    });

  } catch (error) {

    console.error(
      'Get Parent Error:',
      error
    );

    return res.status(500).json({

      success: false,

      message:
        error.message,

    });

  }
};

// @desc    Update parent

const updateParent = async (
  req,
  res
) => {

  try {

    const parent =
      await Parent.findByIdAndUpdate(

        req.params.id,

        req.body,

        {

          new: true,

          runValidators: true,

        }

      );

    if (!parent) {

      return res.status(404).json({

        success: false,

        message:
          'Parent not found',

      });

    }

    // Activity Log

    await logActivity({

      user:
        req.user.id,

      action:
        'Updated parent',

      module:
        'parent',

      description: `Updated parent ID: ${req.params.id}`,

      targetId:
        req.params.id,

      targetType:
        'Parent',

      ipAddress:
        req.ip,

    });

    return res.status(200).json({

      success: true,

      message:
        'Parent updated successfully',

      data:
        parent,

    });

  } catch (error) {

    return res.status(500).json({

      success: false,

      message:
        error.message,

    });

  }
};

// @desc    Delete parent

const deleteParent = async (
  req,
  res
) => {

  try {

    const parent =
      await Parent.findById(
        req.params.id
      );

    if (!parent) {

      return res.status(404).json({

        success: false,

        message:
          'Parent not found',

      });

    }

    // Remove parent from students

    await Student.updateMany(

      {

        parents:
          parent._id,

      },

      {

        $pull: {

          parents:
            parent._id,

        },

      }

    );

    await User.findByIdAndDelete(
      parent.user
    );

    await Parent.findByIdAndDelete(
      req.params.id
    );

    // Activity Log

    await logActivity({

      user:
        req.user.id,

      action:
        'Deleted parent',

      module:
        'parent',

      description: `Deleted parent ID: ${req.params.id}`,

      targetId:
        req.params.id,

      targetType:
        'Parent',

      ipAddress:
        req.ip,

    });

    return res.status(200).json({

      success: true,

      message:
        'Parent deleted successfully',

    });

  } catch (error) {

    return res.status(500).json({

      success: false,

      message:
        error.message,

    });

  }
};

// @desc    Get my children

const getMyChildren = async (
  req,
  res
) => {

  try {

    const parent =
      await Parent.findOne({

        user:
          req.user.id,

      }).lean();

    if (!parent) {

      return res.status(404).json({

        success: false,

        message:
          'Parent profile not found',

      });

    }

    if (
      !parent.children ||
      parent.children.length === 0
    ) {

      return res.status(200).json({

        success: true,

        data: [],

      });

    }

    const children =
      await Student.find({

        _id: {

          $in:
            parent.children,

        },

      })

        .populate(
          'user',
          '-password'
        )

        .populate(
          'class'
        )

        .lean();

    return res.status(200).json({

      success: true,

      count:
        children.length,

      data:
        children,

    });

  } catch (error) {

    return res.status(500).json({

      success: false,

      message:
        error.message,

    });

  }
};

// @desc    Get my child

const getMyChild = async (
  req,
  res
) => {

  try {

    const parent =
      await Parent.findOne({

        user:
          req.user.id,

      });

    if (!parent) {

      return res.status(404).json({

        success: false,

        message:
          'Parent profile not found',

      });

    }

    const childId =
      req.params.childId;

    const isMyChild =
      parent.children.some(
        (c) =>
          c.toString() ===
          childId
      );

    if (!isMyChild) {

      return res.status(403).json({

        success: false,

        message:
          'Access denied. Not your child.',

      });

    }

    const child =
      await Student.findById(
        childId
      )

        .populate(
          'user',
          '-password'
        )

        .populate(
          'class'
        );

    if (!child) {

      return res.status(404).json({

        success: false,

        message:
          'Child not found',

      });

    }

    return res.status(200).json({

      success: true,

      data:
        child,

    });

  } catch (error) {

    return res.status(500).json({

      success: false,

      message:
        error.message,

    });

  }
};

// @desc    Link child

const linkChild = async (
  req,
  res
) => {

  try {

    const { childId } =
      req.body;

    const parent =
      await Parent.findById(
        req.params.id
      );

    if (!parent) {

      return res.status(404).json({

        success: false,

        message:
          'Parent not found',

      });

    }

    if (
      parent.children.some(
        (c) =>
          c.toString() ===
          childId
      )
    ) {

      return res.status(400).json({

        success: false,

        message:
          'Child already linked',

      });

    }

    parent.children.push(
      childId
    );

    await parent.save();

    await Student.findByIdAndUpdate(

      childId,

      {

        $addToSet: {

          parents:
            parent._id,

        },

      }

    );

    // Activity Log

    await logActivity({

      user:
        req.user.id,

      action:
        'Linked child to parent',

      module:
        'parent',

      description: `Linked child ${childId} to parent ${req.params.id}`,

      targetId:
        req.params.id,

      targetType:
        'Parent',

      ipAddress:
        req.ip,

    });

    const updated =
      await Parent.findById(
        parent._id
      )

        .populate(
          'user',
          '-password'
        )

        .populate({

          path:
            'children',

          populate: {

            path:
              'user class',

          },

        });

    return res.status(200).json({

      success: true,

      message:
        'Child linked successfully',

      data:
        updated,

    });

  } catch (error) {

    return res.status(500).json({

      success: false,

      message:
        error.message,

    });

  }
};

// @desc    Unlink child

const unlinkChild = async (
  req,
  res
) => {

  try {

    const { childId } =
      req.body;

    const parent =
      await Parent.findById(
        req.params.id
      );

    if (!parent) {

      return res.status(404).json({

        success: false,

        message:
          'Parent not found',

      });

    }

    parent.children =
      parent.children.filter(
        (c) =>
          c.toString() !==
          childId
      );

    await parent.save();

    await Student.findByIdAndUpdate(

      childId,

      {

        $pull: {

          parents:
            parent._id,

        },

      }

    );

    // Activity Log

    await logActivity({

      user:
        req.user.id,

      action:
        'Unlinked child from parent',

      module:
        'parent',

      description: `Unlinked child ${childId} from parent ${req.params.id}`,

      targetId:
        req.params.id,

      targetType:
        'Parent',

      ipAddress:
        req.ip,

    });

    return res.status(200).json({

      success: true,

      message:
        'Child unlinked successfully',

    });

  } catch (error) {

    return res.status(500).json({

      success: false,

      message:
        error.message,

    });

  }
};

module.exports = {

  createParent,

  getAllParents,

  getParent,

  updateParent,

  deleteParent,

  getMyChildren,

  getMyChild,

  linkChild,

  unlinkChild,

};