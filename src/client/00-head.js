window.__ModuleLoader__.load({
  id: 'dsh-github-h',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useState, useEffect, useCallback, useRef } = React

    const KIND = 'dsh-github-h'
    const NS = 'dsh-github-h'
    const STORAGE_KEY = 'dsh-github-h:last-repo'
    const API_ROOT = 'dsh-github-h/api/'
    const RUNS_PER_PAGE = 20

    // ------------------------------------------------------------------ copy

