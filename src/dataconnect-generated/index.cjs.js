const { queryRef, executeQuery, mutationRef, executeMutation, validateArgs } = require('firebase/data-connect');

const connectorConfig = {
  connector: 'example',
  service: 'sociall-linc',
  location: 'us-east4'
};
exports.connectorConfig = connectorConfig;

const getUserProfileRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'getUserProfile', inputVars);
}
getUserProfileRef.operationName = 'getUserProfile';
exports.getUserProfileRef = getUserProfileRef;

exports.getUserProfile = function getUserProfile(dcOrVars, vars) {
  return executeQuery(getUserProfileRef(dcOrVars, vars));
};

const getMyPostsRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'getMyPosts');
}
getMyPostsRef.operationName = 'getMyPosts';
exports.getMyPostsRef = getMyPostsRef;

exports.getMyPosts = function getMyPosts(dc) {
  return executeQuery(getMyPostsRef(dc));
};

const createPostRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'createPost', inputVars);
}
createPostRef.operationName = 'createPost';
exports.createPostRef = createPostRef;

exports.createPost = function createPost(dcOrVars, vars) {
  return executeMutation(createPostRef(dcOrVars, vars));
};

const sendConnectionRequestRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'sendConnectionRequest', inputVars);
}
sendConnectionRequestRef.operationName = 'sendConnectionRequest';
exports.sendConnectionRequestRef = sendConnectionRequestRef;

exports.sendConnectionRequest = function sendConnectionRequest(dcOrVars, vars) {
  return executeMutation(sendConnectionRequestRef(dcOrVars, vars));
};
