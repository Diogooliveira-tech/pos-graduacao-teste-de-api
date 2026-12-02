const userModel = require('../model/userModel');
const { hashPassword } = require('./password');

exports.getAllUsers = () => {
  return userModel.getAllUsers();
};

exports.createUser = async (userData) => {
  const existingUser = await userModel.checkEmailExists(userData.email);
  if (existingUser) {
    throw new Error("E-mail já está em uso");
  }
  return userModel.createUser({ ...userData, senha: await hashPassword(userData.senha) });
};

exports.deleteUser = (userId) => {
  return userModel.deleteUser(userId);
};

exports.getUserById = (userId) => {
  return userModel.getUserById(userId);
};

exports.updateUser = async (userId, userData) => {
  await userModel.getUserById(userId);
  const existingUser = await userModel.checkEmailExists(userData.email);
  if (existingUser && existingUser.id !== Number(userId)) throw new Error('E-mail já está em uso');
  const updatedData = { ...userData };
  if (updatedData.senha !== undefined) updatedData.senha = await hashPassword(updatedData.senha);
  return userModel.updateUser(userId, updatedData);
};
